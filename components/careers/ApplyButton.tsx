"use client";

import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, Check, Copy, Mail, Send, X } from "lucide-react";
import styles from "@/app/careers/careers.module.css";

type ApplyButtonProps = {
  title: string;
  email: string;
  url: string | null;
  placement: "hero" | "sidebar";
};

function CopyField({ label, value }: { label: string; value: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), status === "copied" ? 2500 : 6000);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className={styles.copyField}>
      <span className={styles.copyValue}>{value}</span>
      <button type="button" onClick={copy} aria-label={`Copy ${label}`}>
        {status === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
        {status === "copied" ? "Copied" : "Copy"}
      </button>
      <span role="status" className={status === "failed" ? styles.copyError : "sr-only"}>
        {status === "copied" && `Copied ${label}`}
        {status === "failed" && "Select the text and copy it manually."}
      </span>
    </div>
  );
}

export default function ApplyButton({ title, email, url, placement }: ApplyButtonProps) {
  const hero = placement === "hero";
  const label = hero
    ? <>Apply for this role <ArrowUpRight aria-hidden /></>
    : <><Send aria-hidden /> Apply now</>;

  if (url) return <a href={url} target="_blank" rel="noreferrer">{label}</a>;

  const subject = `Application: ${title}`;
  const recipient = encodeURIComponent(email);
  const encodedSubject = encodeURIComponent(subject);

  return (
    <Dialog.Root>
      <Dialog.Trigger type="button">{label}</Dialog.Trigger>
      {hero && <CopyField label="email address" value={email} />}
      <Dialog.Portal>
        <Dialog.Overlay className={styles.applyOverlay} />
        <Dialog.Content className={styles.applyDialog}>
          <Dialog.Close className={styles.closeDialog} aria-label="Close application options">
            <X aria-hidden />
          </Dialog.Close>
          <p className={styles.applyLabel}>Apply by email</p>
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Description>
            Send your CV or LinkedIn profile with a short introduction. Choose an email app or copy the details below.
          </Dialog.Description>
          <dl>
            <dt className={styles.applyLabel}>Email</dt>
            <dd><CopyField label="email address" value={email} /></dd>
            <dt className={styles.applyLabel}>Subject</dt>
            <dd><CopyField label="subject" value={subject} /></dd>
          </dl>
          <div className={styles.mailOptions}>
            <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${recipient}&su=${encodedSubject}`} target="_blank" rel="noreferrer">
              Continue with Gmail <ArrowUpRight aria-hidden />
            </a>
            <a href={`https://outlook.live.com/mail/0/deeplink/compose?to=${recipient}&subject=${encodedSubject}`} target="_blank" rel="noreferrer">
              Continue with Outlook <ArrowUpRight aria-hidden />
            </a>
            <a href={`mailto:${email}?subject=${encodedSubject}`}>
              Open default mail app <Mail aria-hidden />
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
