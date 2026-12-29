"use client";

import { Button } from "@/src/components/Button";
import { BookingConfirmationModal } from "./BookingConfirmationModal";
import { useBookingForm } from "../hooks/useBookingForm";

export function BookingForm() {
  const {
    values,
    handleChange,
    handleProofChange,
    proofFile,
    handleSubmit,
    isSubmitting,
    error,
    pendingMessage,
    invoiceName,
    confirmWhatsApp,
    cancelWhatsApp,
  } = useBookingForm();

  const isWedding = values.service !== "graduation" && values.service !== "others";

  return (
    <>
    <form className="feature-form" onSubmit={handleSubmit}>
      <div className="client-form-heading">
        <span>Form booking</span>
        <h2>Lengkapi detail pemesanan</h2>
        <p>Field bertanda <strong>*</strong> wajib diisi.</p>
      </div>

      <fieldset className="client-form-section">
        <legend><span>01</span> Pilih layanan</legend>
        <label>
          Jenis layanan
          <select name="service" value={values.service} onChange={handleChange}>
            <option value="graduation">Graduation</option>
            <option value="wedding">Wedding</option>
            <option value="engagement">Engagement</option>
            <option value="pre-wedding">Pre-wedding</option>
            <option value="others">Others / Yearbook</option>
          </select>
        </label>
      </fieldset>

      {values.service === "graduation" && (
        <fieldset className="client-form-section">
          <legend><span>02</span> Detail graduation</legend>
          <label>
            Atas Nama
            <input name="name" value={values.name} onChange={handleChange} required />
          </label>
          <label>
            Nama Instagram
            <input name="instagram" value={values.instagram} onChange={handleChange} />
          </label>
          <label>
            Universitas
            <input
              name="university"
              value={values.university}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Paket
            <input
              name="packageName"
              value={values.packageName}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Nomor WhatsApp
            <input name="phone" value={values.phone} onChange={handleChange} required />
          </label>
        </fieldset>
      )}

      {isWedding && (
        <fieldset className="client-form-section">
          <legend><span>02</span> Detail acara</legend>
          <label>
            Nama CPP
            <input name="cppName" value={values.cppName} onChange={handleChange} required />
          </label>
          <label>
            Nama CPW
            <input name="cpwName" value={values.cpwName} onChange={handleChange} required />
          </label>
          <label>
            Paket yang Diambil
            <input
              name="packageName"
              value={values.packageName}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Username Instagram
            <input name="instagram" value={values.instagram} onChange={handleChange} />
          </label>
          <label>
            Nomor WhatsApp
            <input name="phone" value={values.phone} onChange={handleChange} required />
          </label>
          <label>
            Shareloc / Google Maps
            <input name="shareloc" value={values.shareloc} onChange={handleChange} />
          </label>
          <label>
            MUA
            <input name="mua" value={values.mua} onChange={handleChange} />
          </label>
          <label>
            Dekorasi
            <input name="decoration" value={values.decoration} onChange={handleChange} />
          </label>
          <label>
            MC
            <input name="mc" value={values.mc} onChange={handleChange} />
          </label>
          <label>
            Seserahan
            <input name="seserahan" value={values.seserahan} onChange={handleChange} />
          </label>
          <label>
            Band / Entertainment
            <input
              name="entertainment"
              value={values.entertainment}
              onChange={handleChange}
            />
          </label>
          <label>
            Konsep / Tema Acara
            <input name="theme" value={values.theme} onChange={handleChange} />
          </label>
          <label className="feature-form-full">
            Note / Catatan Tambahan
            <textarea
              name="note"
              value={values.note}
              onChange={handleChange}
              rows={4}
            />
          </label>
        </fieldset>
      )}

      {values.service === "others" && (
        <fieldset className="client-form-section">
          <legend><span>02</span> Detail dokumentasi</legend>
          <label>
            Nama Penanggung Jawab
            <input
              name="responsiblePerson"
              value={values.responsiblePerson}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Instansi
            <input
              name="institution"
              value={values.institution}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Konsep Foto
            <input name="concept" value={values.concept} onChange={handleChange} required />
          </label>
          <label>
            Jumlah Personal
            <input
              name="personCount"
              value={values.personCount}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Nomor WhatsApp
            <input name="phone" value={values.phone} onChange={handleChange} required />
          </label>
        </fieldset>
      )}

      <fieldset className="client-form-section">
        <legend><span>03</span> Jadwal & pembayaran</legend>
        <label>
          Tanggal acara
          <input
            type="date"
            name="eventDate"
            value={values.eventDate}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Waktu
          <input
            type="time"
            name="eventTime"
            value={values.eventTime}
            onChange={handleChange}
          />
        </label>
        <label>
          Down Payment (Rp)
          <input
            type="number"
            min="0"
            name="downPayment"
            value={values.downPayment}
            onChange={handleChange}
            placeholder="Contoh: 300000"
            required
          />
        </label>
        {values.service !== "wedding" &&
          values.service !== "engagement" &&
          values.service !== "pre-wedding" && (
            <label>
              Lokasi
              <input
                name="location"
                value={values.location}
                onChange={handleChange}
                required
              />
            </label>
          )}
        <label className="feature-form-full">
          Bukti Pembayaran DP
          <span className="client-file-input">
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleProofChange}
              required
            />
            <span>
              {proofFile
                ? `${proofFile.name} (${Math.ceil(proofFile.size / 1024)} KB)`
                : "Pilih gambar atau PDF, maksimal 10 MB."}
            </span>
          </span>
        </label>
      </fieldset>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="client-form-actions">
        <p>Dengan mengirim, Anda menyetujui data digunakan untuk konfirmasi booking.</p>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyiapkan konfirmasi..." : "Kirim & Konfirmasi via WhatsApp"}
        </Button>
      </div>
    </form>
    <BookingConfirmationModal
      open={Boolean(pendingMessage)}
      invoiceName={invoiceName}
      onConfirm={confirmWhatsApp}
      onCancel={cancelWhatsApp}
    />
    </>
  );
}
