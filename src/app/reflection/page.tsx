import type { Metadata } from "next";
import { NatalChartClient } from "@/components/astrolabe/NatalChartClient";

export const metadata: Metadata = {
  title: "Hội tụ · Bản Đồ Sao Natal Chart (360° → 0°)",
  description:
    "Bản đồ sao tròn kết nối toàn bộ 7 dự án đã đi qua cùng tổng kết chặng đường và quầng hào quang Solar Corona.",
};

export default function ReflectionPage() {
  return <NatalChartClient />;
}
