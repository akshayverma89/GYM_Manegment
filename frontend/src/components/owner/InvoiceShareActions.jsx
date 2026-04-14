import { ActionButton } from "./OwnerPrimitives";
import { openInvoiceLink } from "../../features/owner/invoiceMessaging";

export default function InvoiceShareActions({ member }) {
  if (!member) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-3">
      <ActionButton
        type="button"
        onClick={() => openInvoiceLink("whatsapp", member)}
        className="bg-emerald-500 text-white hover:bg-emerald-400"
      >
        Send via WhatsApp
      </ActionButton>
      <ActionButton
        type="button"
        onClick={() => openInvoiceLink("sms", member)}
        className="bg-sky-500 text-white hover:bg-sky-400"
      >
        Send via SMS
      </ActionButton>
    </div>
  );
}
