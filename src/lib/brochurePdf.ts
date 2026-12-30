import { jsPDF } from "jspdf";

export interface BrochurePayload {
  referenceCode: string;
  routeNames: string[];
  days: number;
  travellers: number;
  stayCategory: string;
  styles: string[];
  notes: string;
  highlights?: string[];
  itineraryDays?: Array<{ day: number; title: string; summary: string }>;
}

/**
 * Generates and downloads a real branded JD TOURS & TRAVELS itinerary brochure PDF.
 * All figures and inclusions are clearly marked as illustrative demo content.
 */
export function generateJourneyBrochurePDF(payload: BrochurePayload): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const w = doc.internal.pageSize.getWidth();
  let y = 0;

  // Obsidian / Deep Petrol Brand Header Banner
  doc.setFillColor(16, 24, 32);
  doc.rect(0, 0, w, 128, "F");
  doc.setFillColor(22, 54, 56);
  doc.rect(0, 122, w, 6, "F");

  // Brand Title
  doc.setTextColor(245, 243, 238);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.text("JD TOURS & TRAVELS", 42, 58);

  doc.setTextColor(201, 184, 154);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Discover India. Explore the World.", 42, 80);

  doc.setFontSize(9.5);
  doc.setTextColor(184, 201, 204);
  doc.text(`Sample Itinerary Brochure  •  Ref: ${payload.referenceCode}`, 42, 104);

  // Journey Title Section
  y = 166;
  doc.setTextColor(16, 24, 32);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.text(payload.routeNames.join("  ->  ") || "Custom Journey", 42, y);

  y += 28;
  doc.setFillColor(242, 245, 245);
  doc.roundedRect(42, y - 14, w - 84, 62, 8, 8, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(22, 54, 56);
  doc.text("DURATION", 60, y + 6);
  doc.text("TRAVELLERS", 180, y + 6);
  doc.text("ACCOMMODATION", 300, y + 6);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(16, 24, 32);
  doc.setFontSize(12);
  doc.text(`${payload.days} Days`, 60, y + 26);
  doc.text(`${payload.travellers} Guests`, 180, y + 26);
  doc.text(payload.stayCategory, 300, y + 26);

  y += 74;
  if (payload.styles.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(22, 54, 56);
    doc.text("TRAVEL PREFERENCES", 42, y);
    y += 16;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 72, 80);
    doc.setFontSize(11);
    doc.text(payload.styles.join("  •  "), 42, y);
    y += 26;
  }

  // Day-by-Day Sample Outline
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(16, 24, 32);
  doc.text("Illustrative Day-by-Day Itinerary", 42, y);
  y += 18;

  const days =
    payload.itineraryDays && payload.itineraryDays.length > 0
      ? payload.itineraryDays
      : Array.from({ length: Math.min(payload.days, 8) }, (_, idx) => {
          const stopName =
            payload.routeNames[idx % Math.max(payload.routeNames.length, 1)] ||
            "Destination";
          return {
            day: idx + 1,
            title: `Explore ${stopName}`,
            summary: `Curated sightseeing, scenic pauses, and unhurried evening leisure in ${stopName} (sample outline).`,
          };
        });

  for (const d of days) {
    if (y > 700) {
      doc.addPage();
      y = 56;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(22, 54, 56);
    doc.text(`Day ${d.day}: ${d.title}`, 42, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(70, 82, 90);
    const lines = doc.splitTextToSize(d.summary, w - 84);
    doc.text(lines, 42, y);
    y += lines.length * 13 + 10;
  }

  if (payload.notes) {
    y += 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(22, 54, 56);
    doc.text("Additional Requirements", 42, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(65, 75, 85);
    const noteLines = doc.splitTextToSize(payload.notes, w - 84);
    doc.text(noteLines, 42, y);
    y += noteLines.length * 13 + 12;
  }

  // Sample Inclusions / Exclusions
  if (y > 670) {
    doc.addPage();
    y = 56;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(22, 54, 56);
  doc.text("Sample Inclusions (Illustrative)", 42, y);
  doc.text("Sample Exclusions", w / 2 + 12, y);
  y += 15;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(70, 82, 90);
  doc.text("• Handpicked stay category\n• Private local transfers\n• Daily breakfast", 42, y);
  doc.text("• Airfare / rail tickets (unless quoted)\n• Personal expenses & permits\n• Unspecified meals", w / 2 + 12, y);

  // Footer Disclaimer + Demo Contact
  const fy = doc.internal.pageSize.getHeight() - 78;
  doc.setDrawColor(201, 184, 154);
  doc.line(42, fy, w - 42, fy);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(95, 106, 114);
  doc.text(
    "DEMO NOTICE: Illustrative itinerary only. No confirmed prices, bookings, or live availability are represented.",
    42,
    fy + 16
  );
  doc.text(
    "JD TOURS & TRAVELS  •  Chennai, Tamil Nadu, India  •  bookings@jdtours.example  •  +91 9XXXX XXXXX (Demo)",
    42,
    fy + 32
  );
  doc.setTextColor(150, 130, 96);
  doc.text("Designed & Developed by 6TH CIVILIANS", 42, fy + 48);

  doc.save(`JD-Tours-and-Travels-${payload.referenceCode}.pdf`);
}
