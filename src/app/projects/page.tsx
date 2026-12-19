import type { Metadata } from "next";
import { ZodiacWheelClient } from "@/components/astrolabe/ZodiacWheelClient";

export const metadata: Metadata = {
  title: "Tinh đồ 360° · Bánh Xe Hoàng Đạo & Ống Kính Thiên Văn",
  description:
    "Bánh xe 12 cung Hoàng Đạo 360° với 7 vùng khí quyển vũ trụ riêng biệt và mục lục đầy đủ 7 dự án.",
};

export default function ProjectsPage() {
  return <ZodiacWheelClient />;
}
