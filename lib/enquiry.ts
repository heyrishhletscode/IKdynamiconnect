import { z } from "zod";
import { getSector } from "./sectors";

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.email("Please enter a valid email address.").max(254),
  phone: z.string().trim().max(24).refine((value) => !value || /^[+()\d\s-]{7,24}$/.test(value), "Please enter a valid phone number."),
  company: z.string().trim().max(120),
  sector: z.enum(["telecom", "cloud", "consultancy", "fintech"]),
  service: z.string().max(80),
  message: z.string().trim().min(15, "Please add at least 15 characters about your requirements.").max(3000),
  consent: z.literal(true, { error: "Please confirm consent to save this preview enquiry." })
}).strict().superRefine((data, context) => {
  if (data.service && !getSector(data.sector)?.services.some((service) => service.slug === data.service)) {
    context.addIssue({ code: "custom", path: ["service"], message: "Please choose a service from the selected sector." });
  }
});
