<?php

namespace App\Services;

use App\Models\Setting;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class SettingService
{
    /**
     * Default fallback configuration values.
     */
    protected const DEFAULT_TAX_PERCENTAGE = 11.00;

    protected const DEFAULT_TAX_ACTIVE = true;

    protected const DEFAULT_STORE_NAME = 'Apotek Medika Sehat';

    protected const DEFAULT_STORE_ADDRESS = 'Jl. Farmasi Raya No. 45, Jakarta Selatan';

    protected const DEFAULT_STORE_PHONE = '021-7890123 / 0812-3456-7890';

    protected const DEFAULT_STORE_RECEIPT_FOOTER = 'Terima kasih atas kunjungan Anda. Semoga lekas sembuh!';

    protected const DEFAULT_RECEIPT_PAPER_WIDTH = 80;

    protected const DEFAULT_RECEIPT_AUTO_PRINT = false;

    /**
     * Get configured tax percentage rate.
     */
    public function getTaxPercentage(): float
    {
        $value = Setting::get('tax_percentage', (string) self::DEFAULT_TAX_PERCENTAGE);

        return (float) $value;
    }

    /**
     * Check if tax calculation is currently enabled.
     */
    public function isTaxActive(): bool
    {
        $value = Setting::get('tax_is_active', self::DEFAULT_TAX_ACTIVE ? 'true' : 'false');

        return in_array(strtolower((string) $value), ['true', '1', 'yes', 'on'], true);
    }

    /**
     * Get effective tax rate percentage (0.0 if inactive).
     */
    public function getEffectiveTaxRate(): float
    {
        return $this->isTaxActive() ? $this->getTaxPercentage() : 0.0;
    }

    /**
     * Calculate tax amount for a given subtotal.
     */
    public function calculateTax(float $subtotal): float
    {
        $taxRate = $this->getEffectiveTaxRate();

        if ($taxRate <= 0.0 || $subtotal <= 0.0) {
            return 0.0;
        }

        return round($subtotal * ($taxRate / 100), 2);
    }

    /**
     * Update tax percentage and active toggle status.
     */
    public function updateTaxSettings(float $percentage, bool $isActive): void
    {
        Setting::set('tax_percentage', number_format($percentage, 2, '.', ''));
        Setting::set('tax_is_active', $isActive);
    }

    /**
     * Get store information details for receipts, invoices, and checkout payment info.
     *
     * @return array{
     *     name: string,
     *     address: string,
     *     phone: string,
     *     receipt_footer: string,
     *     receipt_paper_width: int,
     *     receipt_auto_print: bool,
     *     qris_image_url: string|null,
     *     bank_name: string,
     *     bank_account_number: string,
     *     bank_account_holder: string
     * }
     */
    public function getStoreInfo(): array
    {
        $paperWidth = (int) Setting::get('store_receipt_paper_width', (string) self::DEFAULT_RECEIPT_PAPER_WIDTH);
        $autoPrint = (string) Setting::get('store_receipt_auto_print', self::DEFAULT_RECEIPT_AUTO_PRINT ? 'true' : 'false');
        $qrisPath = (string) Setting::get('store_qris_image_path', '');

        return [
            'name' => (string) Setting::get('store_name', self::DEFAULT_STORE_NAME),
            'address' => (string) Setting::get('store_address', self::DEFAULT_STORE_ADDRESS),
            'phone' => (string) Setting::get('store_phone', self::DEFAULT_STORE_PHONE),
            'receipt_footer' => (string) Setting::get('store_receipt_footer', self::DEFAULT_STORE_RECEIPT_FOOTER),
            'receipt_paper_width' => max(48, min(120, $paperWidth ?: self::DEFAULT_RECEIPT_PAPER_WIDTH)),
            'receipt_auto_print' => in_array(strtolower($autoPrint), ['true', '1', 'yes', 'on'], true),
            'qris_image_url' => $qrisPath !== '' ? '/storage/'.ltrim($qrisPath, '/') : null,
            'bank_name' => (string) Setting::get('store_bank_name', ''),
            'bank_account_number' => (string) Setting::get('store_bank_account_number', ''),
            'bank_account_holder' => (string) Setting::get('store_bank_account_holder', ''),
        ];
    }

    /**
     * Update store information details.
     *
     * @param  array{
     *     name?: string,
     *     address?: string,
     *     phone?: string,
     *     receipt_footer?: string,
     *     receipt_paper_width?: int,
     *     receipt_auto_print?: bool,
     *     qris_image?: UploadedFile|null,
     *     remove_qris_image?: bool,
     *     bank_name?: string|null,
     *     bank_account_number?: string|null,
     *     bank_account_holder?: string|null
     * }  $info
     */
    public function updateStoreInfo(array $info): void
    {
        if (isset($info['name'])) {
            Setting::set('store_name', $info['name']);
        }
        if (isset($info['address'])) {
            Setting::set('store_address', $info['address']);
        }
        if (isset($info['phone'])) {
            Setting::set('store_phone', $info['phone']);
        }
        if (isset($info['receipt_footer'])) {
            Setting::set('store_receipt_footer', $info['receipt_footer']);
        }
        if (isset($info['receipt_paper_width'])) {
            Setting::set('store_receipt_paper_width', (string) max(48, min(120, (int) $info['receipt_paper_width'])));
        }
        if (isset($info['receipt_auto_print'])) {
            Setting::set('store_receipt_auto_print', $info['receipt_auto_print'] ? 'true' : 'false');
        }

        $currentQrisPath = (string) Setting::get('store_qris_image_path', '');
        if (! empty($info['remove_qris_image']) && $currentQrisPath !== '') {
            Storage::disk('public')->delete($currentQrisPath);
            Setting::set('store_qris_image_path', '');
            $currentQrisPath = '';
        }
        if (! empty($info['qris_image']) && $info['qris_image'] instanceof UploadedFile) {
            if ($currentQrisPath !== '') {
                Storage::disk('public')->delete($currentQrisPath);
            }
            $storedPath = $info['qris_image']->store('payments', 'public');
            Setting::set('store_qris_image_path', $storedPath);
        }

        if (array_key_exists('bank_name', $info)) {
            Setting::set('store_bank_name', (string) ($info['bank_name'] ?? ''));
        }
        if (array_key_exists('bank_account_number', $info)) {
            Setting::set('store_bank_account_number', (string) ($info['bank_account_number'] ?? ''));
        }
        if (array_key_exists('bank_account_holder', $info)) {
            Setting::set('store_bank_account_holder', (string) ($info['bank_account_holder'] ?? ''));
        }
    }

    /**
     * Get all settings as key-value array.
     *
     * @return array<string, mixed>
     */
    public function getAllSettings(): array
    {
        return Setting::all()->pluck('value', 'key')->toArray();
    }
}
