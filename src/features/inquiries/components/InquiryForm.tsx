"use client";

import { Button } from "@/src/components/Button";
import { useInquiryForm } from "../hooks/useInquiryForm";

export function InquiryForm() {
  const {
    values,
    handleChange,
    handleSubmit,
    isSubmitting,
    error,
  } = useInquiryForm();

  return (
    <form className="feature-form" onSubmit={handleSubmit}>
      <div className="client-form-heading">
        <span>Form pertanyaan</span>
        <h2>Ceritakan kebutuhan Anda</h2>
        <p>Isi beberapa detail singkat untuk memulai percakapan.</p>
      </div>

      <fieldset className="client-form-section">
        <legend><span>01</span> Tentang Anda</legend>
        <label>
          Nama
          <input name="name" value={values.name} onChange={handleChange} required />
        </label>
        <label>
          Nomor WhatsApp
          <input name="phone" value={values.phone} onChange={handleChange} required />
        </label>
      </fieldset>

      <fieldset className="client-form-section">
        <legend><span>02</span> Detail acara</legend>
        <label>
          Jenis layanan
          <select name="service" value={values.service} onChange={handleChange}>
            <option value="graduation">Graduation</option>
            <option value="wedding">Wedding</option>
            <option value="engagement">Engagement</option>
            <option value="pre-wedding">Pre-wedding</option>
            <option value="others">Others</option>
          </select>
        </label>

        {values.service === "graduation" ? (
          <>
          <label>
            Dari kampus
            <input
              name="university"
              value={values.university}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            pre/post/gradu
            <select
              name="stage"
              value={values.stage}
              onChange={handleChange}
              required
            >
              <option value="">Pilih tahap</option>
              <option value="pre">Pre</option>
              <option value="post">Post</option>
              <option value="gradu">Gradu</option>
            </select>
          </label>
          </>
        ) : (
          <>
          <label>
            Domisili
            <input
              name="domicile"
              value={values.domicile}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Acara
            <input
              name="event"
              value={values.event}
              onChange={handleChange}
              required
            />
          </label>
          </>
        )}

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
      </fieldset>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="client-form-actions">
        <p>Pesan pembuka akan otomatis disiapkan sesuai pilihan layanan.</p>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyiapkan pesan..." : "Kirim Pertanyaan via WhatsApp"}
        </Button>
      </div>
    </form>
  );
}
