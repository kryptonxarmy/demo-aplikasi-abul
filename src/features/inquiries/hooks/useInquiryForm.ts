"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { createInquiryMessage } from "../assets/inquiryTemplates";
import { initialInquiryValues } from "../store/inquiryStore";
import type { InquiryFormValues } from "../types/inquiry";

export function useInquiryForm() {
  const [values, setValues] = useState<InquiryFormValues>(initialInquiryValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "inquiry", values }),
      });

      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(result.error ?? "Gagal menyimpan pertanyaan.");
      }

      const message = encodeURIComponent(createInquiryMessage(values));
      window.location.assign(
        `https://wa.me/628133215268?text=${message}`
      );
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Terjadi kesalahan saat menyimpan pertanyaan."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return { values, handleChange, handleSubmit, isSubmitting, error };
}
