"use client";

import { useSearchParams } from "next/navigation";
import { getSector } from "@/lib/sectors";
import { EnquiryForm } from "./enquiry-form";

export function ContactEnquiry() {
  const query = useSearchParams();
  const sector = getSector(query.get("sector") ?? "") ?? getSector("telecom")!;
  const service = sector.services.find((item) => item.slug === query.get("service"))?.slug ?? "";
  return <EnquiryForm key={`${sector.id}-${service}`} initialSector={sector.id} initialService={service} />;
}
