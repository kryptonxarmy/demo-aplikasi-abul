"use client";

import {
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { createBookingMessage } from "../assets/bookingTemplates";
import { createInvoicePdf } from "../assets/invoicePdf";
import { downloadFile, openWhatsApp } from "../assets/shareBooking";
import { initialBookingValues } from "../store/bookingStore";
import type { BookingFormValues } from "../types/booking";

export function useBookingForm() {
  const [values, setValues] = useState<BookingFormValues>(initialBookingValues);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [pendingMessage, setPendingMessage] = useState("");
  const [invoiceName, setInvoiceName] = useState("");

  function handleChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleProofChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setProofFile(file);
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      if (!proofFile) {
        throw new Error("Bukti pembayaran DP wajib dilampirkan.");
      }

      if (proofFile.size > 10 * 1024 * 1024) {
        throw new Error("Bukti pembayaran maksimal 10 MB.");
      }

      if (
        !proofFile.type.startsWith("image/") &&
        proofFile.type !== "application/pdf"
      ) {
        throw new Error("Bukti pembayaran harus berupa gambar atau PDF.");
      }

      const formData = new FormData();
      formData.append("values", JSON.stringify(values));
      formData.append("proof", proofFile);

      const response = await fetch("/api/submissions", {
        method: "POST",
        body: formData,
      });

      const result = (await response.json()) as {
        id?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(result.error ?? "Gagal menyimpan booking.");
      }

      if (!result.id) {
        throw new Error("Database tidak mengembalikan ID booking.");
      }

      const invoiceFile = await createInvoicePdf(values, result.id);
      downloadFile(invoiceFile);
      setInvoiceName(invoiceFile.name);
      setPendingMessage(createBookingMessage(values));
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Terjadi kesalahan saat menyimpan booking."
      );
    } finally {
      setIsSubmitting(false);
    }

  }

  function confirmWhatsApp() {
    if (!pendingMessage) return;
    openWhatsApp(pendingMessage);
  }

  function cancelWhatsApp() {
    setPendingMessage("");
    setInvoiceName("");
  }

  return {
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
  };
}
