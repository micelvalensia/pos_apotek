<?php

namespace App\Services;

use App\Models\ProductBatch;
use App\Models\Sale;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportService
{
    /**
     * Build base query for sales transactions applying all relevant filters.
     *
     * @param  array{
     *     start_date?: string|null,
     *     end_date?: string|null,
     *     user_id?: int|string|null,
     *     payment_method?: string|null,
     *     product_id?: int|string|null,
     *     search?: string|null
     * }  $filters
     */
    public function buildFilteredQuery(array $filters): Builder
    {
        $query = Sale::query();

        // Date Range Filtering (Default to start of current month until today if not set)
        if (! empty($filters['start_date'])) {
            $query->whereDate('created_at', '>=', $filters['start_date']);
        }
        if (! empty($filters['end_date'])) {
            $query->whereDate('created_at', '<=', $filters['end_date']);
        }

        // Cashier Filter
        if (! empty($filters['user_id']) && $filters['user_id'] !== 'all') {
            $query->where('user_id', (int) $filters['user_id']);
        }

        // Payment Method Filter
        if (! empty($filters['payment_method']) && $filters['payment_method'] !== 'all') {
            $query->where('payment_method', strtolower((string) $filters['payment_method']));
        }

        // Specific Product Filter (Sales containing product_id)
        if (! empty($filters['product_id']) && $filters['product_id'] !== 'all') {
            $productId = (int) $filters['product_id'];
            $query->whereHas('items', function ($q) use ($productId) {
                $q->where('product_id', $productId);
            });
        }

        // Invoice Number or Note Search
        if (! empty($filters['search'])) {
            $search = trim($filters['search']);
            $query->where('invoice_number', 'like', "%{$search}%");
        }

        return $query;
    }

    /**
     * Get 3 Financial Summary KPI metrics (Total Revenue, Total COGS, Net Profit & Margins).
     *
     * @param  array<string, mixed>  $filters
     * @return array{
     *     total_revenue: float,
     *     total_cogs: float,
     *     total_tax: float,
     *     gross_profit: float,
     *     net_profit: float,
     *     profit_margin: float,
     *     total_transactions: int
     * }
     */
    public function getFinancialSummary(array $filters): array
    {
        $query = $this->buildFilteredQuery($filters);

        $totalRevenue = (float) (clone $query)->sum('total_revenue');
        $totalCogs = (float) (clone $query)->sum('total_cogs');
        $totalTax = (float) (clone $query)->sum('tax_amount');
        $totalTransactions = (int) (clone $query)->count();

        $grossProfit = $totalRevenue - $totalCogs;
        $netProfit = $totalRevenue - $totalCogs - $totalTax;
        $profitMargin = $totalRevenue > 0 ? round(($netProfit / $totalRevenue) * 100, 1) : 0.0;
        $avgTransactionValue = $totalTransactions > 0 ? round($totalRevenue / $totalTransactions, 2) : 0.0;

        return [
            'total_revenue' => round($totalRevenue, 2),
            'total_cogs' => round($totalCogs, 2),
            'total_tax' => round($totalTax, 2),
            'gross_profit' => round($grossProfit, 2),
            'net_profit' => round($netProfit, 2),
            'profit_margin' => $profitMargin,
            'total_transactions' => $totalTransactions,
            'avg_transaction_value' => $avgTransactionValue,
        ];
    }

    /**
     * Get revenue and transaction count grouped by payment method.
     *
     * @param  array<string, mixed>  $filters
     * @return array<int, array{payment_method: string, transactions_count: int, total_revenue: float, total_tax: float}>
     */
    public function getPaymentMethodBreakdown(array $filters): array
    {
        return (clone $this->buildFilteredQuery($filters))
            ->select([
                'payment_method',
                DB::raw('COUNT(*) as transactions_count'),
                DB::raw('SUM(total_revenue) as total_revenue'),
                DB::raw('SUM(tax_amount) as total_tax'),
            ])
            ->groupBy('payment_method')
            ->orderByDesc('total_revenue')
            ->get()
            ->map(fn ($row) => [
                'payment_method' => strtoupper((string) $row->payment_method),
                'transactions_count' => (int) $row->transactions_count,
                'total_revenue' => round((float) $row->total_revenue, 2),
                'total_tax' => round((float) $row->total_tax, 2),
            ])
            ->values()
            ->all();
    }

    /**
     * Get top selling products with quantity, revenue, COGS, and profit contribution.
     *
     * @param  array<string, mixed>  $filters
     * @return array<int, array{product_id: int, product_name: string, base_unit_name: string, transactions_count: int, total_qty_sold: int, total_revenue: float, total_cogs: float, net_profit: float}>
     */
    public function getTopProducts(array $filters, int $limit = 10): array
    {
        $saleIds = (clone $this->buildFilteredQuery($filters))->select('id');

        $query = DB::table('sale_items')
            ->join('products', 'sale_items.product_id', '=', 'products.id')
            ->join('product_units', 'sale_items.unit_id', '=', 'product_units.id')
            ->whereIn('sale_items.sale_id', $saleIds);

        if (! empty($filters['product_id']) && $filters['product_id'] !== 'all') {
            $query->where('sale_items.product_id', (int) $filters['product_id']);
        }

        return $query
            ->select([
                'products.id as product_id',
                'products.name as product_name',
                'products.base_unit_name',
                DB::raw('COUNT(DISTINCT sale_items.sale_id) as transactions_count'),
                DB::raw('SUM(sale_items.qty * product_units.multiplier) as total_qty_sold'),
                DB::raw('SUM(sale_items.total_price) as total_revenue'),
                DB::raw('SUM(sale_items.total_cogs) as total_cogs'),
            ])
            ->groupBy('products.id', 'products.name', 'products.base_unit_name')
            ->orderByDesc('total_revenue')
            ->limit($limit)
            ->get()
            ->map(function ($row) {
                $revenue = (float) $row->total_revenue;
                $cogs = (float) $row->total_cogs;

                return [
                    'product_id' => (int) $row->product_id,
                    'product_name' => (string) $row->product_name,
                    'base_unit_name' => (string) $row->base_unit_name,
                    'transactions_count' => (int) $row->transactions_count,
                    'total_qty_sold' => (int) $row->total_qty_sold,
                    'total_revenue' => round($revenue, 2),
                    'total_cogs' => round($cogs, 2),
                    'net_profit' => round($revenue - $cogs, 2),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * Get inbound batch spending in period and current expired / expiring stock value.
     *
     * @param  array<string, mixed>  $filters
     * @return array{inbound_total_value: float, inbound_batches_count: int, expired_stock_value: float, expiring_soon_value: float}
     */
    public function getInventoryHighlights(array $filters): array
    {
        $inboundQuery = ProductBatch::query();
        if (! empty($filters['start_date'])) {
            $inboundQuery->whereDate('created_at', '>=', $filters['start_date']);
        }
        if (! empty($filters['end_date'])) {
            $inboundQuery->whereDate('created_at', '<=', $filters['end_date']);
        }
        if (! empty($filters['product_id']) && $filters['product_id'] !== 'all') {
            $inboundQuery->where('product_id', (int) $filters['product_id']);
        }

        $inboundTotalValue = (float) (clone $inboundQuery)->sum(DB::raw('base_qty * cost_per_base_unit'));
        $inboundBatchesCount = (int) (clone $inboundQuery)->count();

        $today = Carbon::today()->toDateString();
        $soonThreshold = Carbon::today()->addDays(30)->toDateString();

        $expiredStockValue = (float) ProductBatch::query()
            ->where('base_qty', '>', 0)
            ->whereDate('expiry_date', '<', $today)
            ->sum(DB::raw('base_qty * cost_per_base_unit'));

        $expiringSoonValue = (float) ProductBatch::query()
            ->where('base_qty', '>', 0)
            ->whereDate('expiry_date', '>=', $today)
            ->whereDate('expiry_date', '<=', $soonThreshold)
            ->sum(DB::raw('base_qty * cost_per_base_unit'));

        return [
            'inbound_total_value' => round($inboundTotalValue, 2),
            'inbound_batches_count' => $inboundBatchesCount,
            'expired_stock_value' => round($expiredStockValue, 2),
            'expiring_soon_value' => round($expiringSoonValue, 2),
        ];
    }

    /**
     * Get daily time-series data for Revenue vs COGS chart.
     *
     * @param  array<string, mixed>  $filters
     * @return array<int, array{
     *     date: string,
     *     label: string,
     *     revenue: float,
     *     cogs: float,
     *     tax: float,
     *     net_profit: float
     * }>
     */
    public function getRevenueVsCogsChart(array $filters): array
    {
        $query = $this->buildFilteredQuery($filters);

        $results = (clone $query)
            ->select([
                DB::raw('DATE(created_at) as sale_date'),
                DB::raw('SUM(total_revenue) as daily_revenue'),
                DB::raw('SUM(total_cogs) as daily_cogs'),
                DB::raw('SUM(tax_amount) as daily_tax'),
            ])
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy(DB::raw('DATE(created_at)'), 'asc')
            ->get();

        return $results->map(function ($row) {
            $revenue = (float) $row->daily_revenue;
            $cogs = (float) $row->daily_cogs;
            $tax = (float) $row->daily_tax;
            $netProfit = $revenue - $cogs - $tax;

            $dateObj = Carbon::parse($row->sale_date);

            return [
                'date' => $row->sale_date,
                'label' => $dateObj->translatedFormat('d M'),
                'revenue' => round($revenue, 2),
                'cogs' => round($cogs, 2),
                'tax' => round($tax, 2),
                'net_profit' => round($netProfit, 2),
            ];
        })->values()->all();
    }

    /**
     * Get paginated transactions list with eager-loaded relations.
     *
     * @param  array<string, mixed>  $filters
     */
    public function getTransactions(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        $query = $this->buildFilteredQuery($filters)
            ->with([
                'user:id,name,email',
                'items.product:id,name,base_unit_name',
                'items.productUnit:id,unit_name,multiplier',
            ])
            ->orderBy('created_at', 'desc');

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Export filtered sales transactions as a downloadable CSV spreadsheet.
     *
     * @param  array<string, mixed>  $filters
     */
    public function exportCsv(array $filters): StreamedResponse
    {
        $filename = 'laporan_penjualan_pos_'.date('Ymd_His').'.csv';

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        $callback = function () use ($filters) {
            $handle = fopen('php://output', 'w');

            // Add UTF-8 BOM for Indonesian Excel compatibility
            fwrite($handle, "\xEF\xBB\xBF");

            // CSV Column Header
            fputcsv($handle, [
                'No. Nota Invoice',
                'Tanggal & Waktu',
                'Kasir',
                'Item Obat Terjual',
                'Metode Pembayaran',
                'Total Omzet / Revenue (Rp)',
                'Modal HPP / COGS (Rp)',
                'Pajak PPN (Rp)',
                'Laba Bersih / Net Profit (Rp)',
            ]);

            $this->buildFilteredQuery($filters)
                ->with(['user', 'items.product', 'items.productUnit'])
                ->orderBy('created_at', 'desc')
                ->chunk(100, function ($sales) use ($handle) {
                    foreach ($sales as $sale) {
                        $itemsSummary = $sale->items->map(function ($item) {
                            $productName = $item->product?->name ?? 'Obat';
                            $unitName = $item->productUnit?->unit_name ?? 'Unit';

                            return "{$productName} ({$item->qty} {$unitName})";
                        })->implode('; ');

                        $netProfit = $sale->total_revenue - $sale->total_cogs - $sale->tax_amount;

                        fputcsv($handle, [
                            $sale->invoice_number,
                            $sale->created_at->format('d/m/Y H:i:s'),
                            $sale->user?->name ?? 'Kasir',
                            $itemsSummary,
                            strtoupper($sale->payment_method),
                            number_format($sale->total_revenue, 2, '.', ''),
                            number_format($sale->total_cogs, 2, '.', ''),
                            number_format($sale->tax_amount, 2, '.', ''),
                            number_format($netProfit, 2, '.', ''),
                        ]);
                    }
                });

            fclose($handle);
        };

        return new StreamedResponse($callback, 200, $headers);
    }
}
