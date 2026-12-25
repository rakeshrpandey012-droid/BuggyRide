"use client";

import { WorksWheel, type WorksWheelItem } from "./ui/works-wheel";

const CAMPUS_SHOWCASE: WorksWheelItem[] = [
  {
    title: "Solar Campus Shuttle",
    image:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=900&q=80",
    href: "#find-rides",
  },
  {
    title: "Spare-Helmet Carpool",
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80",
    href: "#find-rides",
  },
  {
    title: "15-Min Gate Pass",
    image:
      "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=900&q=80",
    href: "#gate-pass",
  },
  {
    title: "Live Route Telemetry",
    image:
      "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=900&q=80",
    href: "#live-tracker",
  },
  {
    title: "Station & Exam Pools",
    image:
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80",
    href: "#ride-buddies",
  },
  {
    title: "Electric Auto Loops",
    image:
      "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=900&q=80",
    href: "#find-rides",
  },
];

export default function WorksWheelDemo() {
  return (
    <div className="h-[34rem] w-full overflow-hidden rounded-3xl border border-slate-200/80 bg-[#FAF7F0] text-[#0F172A] shadow-sm dark:border-white/10 dark:bg-[#090D16] dark:text-[#F8FAFC]">
      <WorksWheel
        items={CAMPUS_SHOWCASE}
        label="BuggyRide '26"
        action="Explore"
      />
    </div>
  );
}
