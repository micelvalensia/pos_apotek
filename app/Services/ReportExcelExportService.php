<?php

namespace App\Services;

use Carbon\Carbon;
use PhpOffice\PhpSpreadsheet\Chart\Chart;
use PhpOffice\PhpSpreadsheet\Chart\DataSeries;
use PhpOffice\PhpSpreadsheet\Chart\DataSeriesValues;
use PhpOffice\PhpSpreadsheet\Chart\Legend;
use PhpOffice\PhpSpreadsheet\Chart\PlotArea;
use PhpOffice\PhpSpreadsheet\Chart\Title;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportExcelExportService
{
    public function __construct(
        protected ReportService $reportService,
        protected SettingService $settingService,
    ) {}

    /**
     * Export styled Excel (.xlsx) report with optional scope ('all' | 'summary' | 'transactions').
     *
     * @param  array<string, mixed>  $filters
     */
    public function export(array $filters, string $scope = 'all'): StreamedResponse
    {
        $spreadsheet = new Spreadsheet;
        $spreadsheet->getDefaultStyle()->getFont()->setName('Calibri')->setSize(10);

        $normalizedScope = in_array($scope, ['all', 'summary', 'transactions'], true) ? $scope : 'all';

        if ($normalizedScope === 'transactions') {
            $spreadsheet->removeSheetByIndex(0);
            $this->buildTransactionsSheet($spreadsheet, $filters);
        } else {
            $store = $this->settingService->getStoreInfo();
            $summary = $this->reportService->getFinancialSummary($filters);
            $chartData = $this->reportService->getRevenueVsCogsChart($filters);
            $paymentBreakdown = $this->reportService->getPaymentMethodBreakdown($filters);
            $topProducts = $this->reportService->getTopProducts($filters, 25);

            $this->buildSummarySheet($spreadsheet, $store, $filters, $summary, $paymentBreakdown, $chartData);

            if ($normalizedScope === 'all') {
                $this->buildTransactionsSheet($spreadsheet, $filters);
            }

            $this->buildTopProductsSheet($spreadsheet, $topProducts);
        }

        $spreadsheet->setActiveSheetIndex(0);

        $prefix = match ($normalizedScope) {
            'summary' => 'laporan_ringkasan_apotek_',
            'transactions' => 'laporan_transaksi_apotek_',
            default => 'laporan_lengkap_apotek_',
        };
        $filename = $prefix.date('Ymd_His').'.xlsx';
        $headers = [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Cache-Control' => 'max-age=0',
        ];

        return new StreamedResponse(function () use ($spreadsheet) {
            $writer = new Xlsx($spreadsheet);
            $writer->setIncludeCharts(true);
            $writer->save('php://output');
        }, 200, $headers);
    }

    /**
     * @param  array<string, mixed>  $store
     * @param  array<string, mixed>  $filters
     * @param  array<string, mixed>  $summary
     * @param  array<int, array<string, mixed>>  $paymentBreakdown
     * @param  array<int, array<string, mixed>>  $chartData
     */
    protected function buildSummarySheet(
        Spreadsheet $spreadsheet,
        array $store,
        array $filters,
        array $summary,
        array $paymentBreakdown,
        array $chartData,
    ): void {
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Ringkasan & Grafik');

        $periodLabel = trim(($filters['start_date'] ?? '-').' s/d '.($filters['end_date'] ?? '-'));
        $sheet->setCellValue('A1', strtoupper((string) ($store['name'] ?? 'POS Apotek')));
        $sheet->setCellValue('A2', (string) ($store['address'] ?? '').' | Telp: '.(string) ($store['phone'] ?? '-'));
        $sheet->setCellValue('A3', "Laporan Penjualan & Finansial ({$periodLabel}) — Dicetak: ".Carbon::now()->format('d/m/Y H:i'));

        $sheet->mergeCells('A1:E1');
        $sheet->mergeCells('A2:E2');
        $sheet->mergeCells('A3:E3');
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(14)->getColor()->setARGB('FF0F766E');
        $sheet->getStyle('A2:A3')->getFont()->setSize(9)->getColor()->setARGB('FF475569');

        // Financial KPI block
        $sheet->setCellValue('A5', 'RINGKASAN FINANSIAL');
        $sheet->setCellValue('B5', 'NILAI');
        $this->styleHeaderRow($sheet, 'A5:B5');

        $kpiRows = [
            ['Total Transaksi (Nota)', $summary['total_transactions'], '#,##0'],
            ['Rata-rata Nilai Transaksi', $summary['avg_transaction_value'], '"Rp "#,##0'],
            ['Total Pendapatan (Revenue)', $summary['total_revenue'], '"Rp "#,##0'],
            ['Total Modal HPP (COGS)', $summary['total_cogs'], '"Rp "#,##0'],
            ['Laba Kotor (Gross Profit)', $summary['gross_profit'], '"Rp "#,##0'],
            ['Total Pajak (PPN)', $summary['total_tax'], '"Rp "#,##0'],
            ['Laba Bersih (Net Profit)', $summary['net_profit'], '"Rp "#,##0'],
            ['Margin Laba Bersih (%)', $summary['profit_margin'] / 100, '0.0%'],
        ];

        $row = 6;
        foreach ($kpiRows as [$label, $val, $format]) {
            $sheet->setCellValue("A{$row}", $label);
            $sheet->setCellValue("B{$row}", $val);
            $sheet->getStyle("B{$row}")->getNumberFormat()->setFormatCode($format);
            $sheet->getStyle("A{$row}:B{$row}")->getBorders()->getAllBorders()->setBorderStyle(Border::BORDER_THIN)->getColor()->setARGB('FFE2E8F0');
            $row++;
        }
        $sheet->getStyle('A12:B12')->getFont()->setBold(true)->getColor()->setARGB('FF065F46');

        // Payment breakdown block
        $payStart = $row + 1;
        $sheet->setCellValue("A{$payStart}", 'METODE PEMBAYARAN');
        $sheet->setCellValue("B{$payStart}", 'JUMLAH NOTA');
        $sheet->setCellValue("C{$payStart}", 'TOTAL OMZET');
        $this->styleHeaderRow($sheet, "A{$payStart}:C{$payStart}");

        $pRow = $payStart + 1;
        foreach ($paymentBreakdown as $pm) {
            $sheet->setCellValue("A{$pRow}", $pm['payment_method']);
            $sheet->setCellValue("B{$pRow}", $pm['transactions_count']);
            $sheet->setCellValue("C{$pRow}", $pm['total_revenue']);
            $sheet->getStyle("B{$pRow}")->getNumberFormat()->setFormatCode('#,##0');
            $sheet->getStyle("C{$pRow}")->getNumberFormat()->setFormatCode('"Rp "#,##0');
            $sheet->getStyle("A{$pRow}:C{$pRow}")->getBorders()->getAllBorders()->setBorderStyle(Border::BORDER_THIN)->getColor()->setARGB('FFE2E8F0');
            $pRow++;
        }

        // Daily chart data table in columns E:H
        $sheet->setCellValue('E5', 'Tanggal');
        $sheet->setCellValue('F5', 'Revenue');
        $sheet->setCellValue('G5', 'COGS');
        $sheet->setCellValue('H5', 'Net Profit');
        $this->styleHeaderRow($sheet, 'E5:H5');

        $cRow = 6;
        foreach ($chartData as $point) {
            $sheet->setCellValue("E{$cRow}", $point['label']);
            $sheet->setCellValue("F{$cRow}", $point['revenue']);
            $sheet->setCellValue("G{$cRow}", $point['cogs']);
            $sheet->setCellValue("H{$cRow}", $point['net_profit']);
            $sheet->getStyle("F{$cRow}:H{$cRow}")->getNumberFormat()->setFormatCode('"Rp "#,##0');
            $sheet->getStyle("E{$cRow}:H{$cRow}")->getBorders()->getAllBorders()->setBorderStyle(Border::BORDER_THIN)->getColor()->setARGB('FFE2E8F0');
            $cRow++;
        }

        if (count($chartData) > 0) {
            $lastChartRow = $cRow - 1;
            $this->attachRevenueChart($sheet, $lastChartRow);
        }

        foreach (['A' => 30, 'B' => 20, 'C' => 20, 'D' => 4, 'E' => 14, 'F' => 18, 'G' => 18, 'H' => 18] as $col => $width) {
            $sheet->getColumnDimension($col)->setWidth($width);
        }
    }

    protected function attachRevenueChart(\PhpOffice\PhpSpreadsheet\Worksheet\Worksheet $sheet, int $lastRow): void
    {
        $titleEscaped = "'Ringkasan & Grafik'";
        $labels = [
            new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_STRING, "{$titleEscaped}!\$F\$5", null, 1),
            new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_STRING, "{$titleEscaped}!\$G\$5", null, 1),
            new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_STRING, "{$titleEscaped}!\$H\$5", null, 1),
        ];
        $categories = [
            new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_STRING, "{$titleEscaped}!\$E\$6:\$E\${$lastRow}", null, $lastRow - 5),
        ];
        $values = [
            new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_NUMBER, "{$titleEscaped}!\$F\$6:\$F\${$lastRow}", null, $lastRow - 5),
            new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_NUMBER, "{$titleEscaped}!\$G\$6:\$G\${$lastRow}", null, $lastRow - 5),
            new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_NUMBER, "{$titleEscaped}!\$H\$6:\$H\${$lastRow}", null, $lastRow - 5),
        ];

        $series = new DataSeries(
            DataSeries::TYPE_BARCHART,
            DataSeries::GROUPING_CLUSTERED,
            range(0, count($values) - 1),
            $labels,
            $categories,
            $values,
        );
        $series->setPlotDirection(DataSeries::DIRECTION_COL);

        $chart = new Chart(
            'revenue_vs_cogs_chart',
            new Title('Tren Revenue vs Modal HPP (COGS) vs Net Profit'),
            new Legend(Legend::POSITION_TOP, null, false),
            new PlotArea(null, [$series]),
        );
        $chart->setTopLeftPosition('J5');
        $chart->setBottomRightPosition('Q22');

        $sheet->addChart($chart);
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    protected function buildTransactionsSheet(Spreadsheet $spreadsheet, array $filters): void
    {
        $sheet = $spreadsheet->createSheet();
        $sheet->setTitle('Rincian Transaksi');

        $headers = [
            'No. Nota',
            'Tanggal & Waktu',
            'Kasir',
            'Item Obat Terjual',
            'Metode',
            'Revenue (Rp)',
            'Modal COGS (Rp)',
            'Pajak PPN (Rp)',
            'Net Profit (Rp)',
        ];
        $sheet->fromArray($headers, null, 'A1');
        $this->styleHeaderRow($sheet, 'A1:I1');

        $row = 2;
        $this->reportService->buildFilteredQuery($filters)
            ->with(['user', 'items.product', 'items.productUnit'])
            ->orderBy('created_at', 'desc')
            ->chunk(100, function ($sales) use ($sheet, &$row) {
                foreach ($sales as $sale) {
                    $itemsSummary = $sale->items->map(function ($item) {
                        $name = $item->product?->name ?? 'Obat';
                        $unit = $item->productUnit?->unit_name ?? 'Unit';

                        return "{$name} ({$item->qty} {$unit})";
                    })->implode('; ');

                    $netProfit = $sale->total_revenue - $sale->total_cogs - $sale->tax_amount;
                    $sheet->fromArray([
                        $sale->invoice_number,
                        $sale->created_at->format('d/m/Y H:i:s'),
                        $sale->user?->name ?? 'Kasir',
                        $itemsSummary,
                        strtoupper((string) $sale->payment_method),
                        (float) $sale->total_revenue,
                        (float) $sale->total_cogs,
                        (float) $sale->tax_amount,
                        (float) $netProfit,
                    ], null, "A{$row}");

                    $sheet->getStyle("F{$row}:I{$row}")->getNumberFormat()->setFormatCode('"Rp "#,##0');
                    $sheet->getStyle("A{$row}:I{$row}")->getBorders()->getAllBorders()->setBorderStyle(Border::BORDER_THIN)->getColor()->setARGB('FFE2E8F0');
                    $row++;
                }
            });

        if ($row > 2) {
            $last = $row - 1;
            $sheet->setCellValue("A{$row}", 'TOTAL');
            $sheet->mergeCells("A{$row}:E{$row}");
            foreach (['F', 'G', 'H', 'I'] as $col) {
                $sheet->setCellValue("{$col}{$row}", "=SUM({$col}2:{$col}{$last})");
                $sheet->getStyle("{$col}{$row}")->getNumberFormat()->setFormatCode('"Rp "#,##0');
            }
            $sheet->getStyle("A{$row}:I{$row}")->getFont()->setBold(true);
            $sheet->getStyle("A{$row}:I{$row}")->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FFF1F5F9');
        }

        foreach (['A' => 22, 'B' => 20, 'C' => 18, 'D' => 42, 'E' => 12, 'F' => 18, 'G' => 18, 'H' => 16, 'I' => 18] as $col => $width) {
            $sheet->getColumnDimension($col)->setWidth($width);
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $topProducts
     */
    protected function buildTopProductsSheet(Spreadsheet $spreadsheet, array $topProducts): void
    {
        $sheet = $spreadsheet->createSheet();
        $sheet->setTitle('Rekap Per Produk');

        $headers = ['Nama Obat', 'Satuan Dasar', 'Jml Nota', 'Qty Terjual (Dasar)', 'Total Omzet (Rp)', 'Total HPP (Rp)', 'Estimasi Profit (Rp)'];
        $sheet->fromArray($headers, null, 'A1');
        $this->styleHeaderRow($sheet, 'A1:G1');

        $row = 2;
        foreach ($topProducts as $item) {
            $sheet->fromArray([
                $item['product_name'],
                $item['base_unit_name'],
                $item['transactions_count'],
                $item['total_qty_sold'],
                $item['total_revenue'],
                $item['total_cogs'],
                $item['net_profit'],
            ], null, "A{$row}");

            $sheet->getStyle("C{$row}:D{$row}")->getNumberFormat()->setFormatCode('#,##0');
            $sheet->getStyle("E{$row}:G{$row}")->getNumberFormat()->setFormatCode('"Rp "#,##0');
            $sheet->getStyle("A{$row}:G{$row}")->getBorders()->getAllBorders()->setBorderStyle(Border::BORDER_THIN)->getColor()->setARGB('FFE2E8F0');
            $row++;
        }

        foreach (['A' => 34, 'B' => 16, 'C' => 12, 'D' => 20, 'E' => 20, 'F' => 20, 'G' => 22] as $col => $width) {
            $sheet->getColumnDimension($col)->setWidth($width);
        }
    }

    protected function styleHeaderRow(\PhpOffice\PhpSpreadsheet\Worksheet\Worksheet $sheet, string $range): void
    {
        $style = $sheet->getStyle($range);
        $style->getFont()->setBold(true)->getColor()->setARGB('FFFFFFFF');
        $style->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF0F766E');
        $style->getAlignment()->setVertical(Alignment::VERTICAL_CENTER);
    }
}
