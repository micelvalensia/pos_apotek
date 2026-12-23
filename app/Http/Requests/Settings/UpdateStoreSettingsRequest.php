<?php

namespace App\Http\Requests\Settings;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStoreSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role?->name === 'admin';
    }

    /**
     * Sanitize store settings.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => is_string($this->name) ? trim(strip_tags($this->name)) : $this->name,
            'address' => is_string($this->address) ? trim(strip_tags($this->address)) : $this->address,
            'phone' => is_string($this->phone) ? trim(strip_tags($this->phone)) : $this->phone,
            'receipt_footer' => is_string($this->receipt_footer) ? trim(strip_tags($this->receipt_footer)) : $this->receipt_footer,
            'receipt_paper_width' => $this->receipt_paper_width !== null ? (int) $this->receipt_paper_width : 80,
            'receipt_auto_print' => filter_var($this->receipt_auto_print, FILTER_VALIDATE_BOOLEAN),
            'remove_qris_image' => filter_var($this->remove_qris_image, FILTER_VALIDATE_BOOLEAN),
            'bank_name' => is_string($this->bank_name) ? trim(strip_tags($this->bank_name)) : $this->bank_name,
            'bank_account_number' => is_string($this->bank_account_number) ? trim(strip_tags($this->bank_account_number)) : $this->bank_account_number,
            'bank_account_holder' => is_string($this->bank_account_holder) ? trim(strip_tags($this->bank_account_holder)) : $this->bank_account_holder,
        ]);
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:500'],
            'phone' => ['required', 'string', 'max:100'],
            'receipt_footer' => ['nullable', 'string', 'max:255'],
            'receipt_paper_width' => ['required', 'integer', 'min:48', 'max:120'],
            'receipt_auto_print' => ['boolean'],
            'qris_image' => ['nullable', 'image', 'mimes:jpeg,jpg,png,webp', 'max:2048'],
            'remove_qris_image' => ['nullable', 'boolean'],
            'bank_name' => ['nullable', 'string', 'max:100'],
            'bank_account_number' => ['nullable', 'string', 'max:100'],
            'bank_account_holder' => ['nullable', 'string', 'max:150'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama apotek wajib diisi.',
            'address.required' => 'Alamat apotek wajib diisi.',
            'phone.required' => 'Nomor telepon apotek wajib diisi.',
        ];
    }
}
