import * as React from "react";
import { FC, useState, useEffect, CSSProperties } from "react";
import { lendingService, HistoryLogItem } from "../LendingsITmen/lendingService";

const FrmreturnequipmentITmen: FC = () => {
    const [historyList, setHistoryList] = useState<HistoryLogItem[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    useEffect(() => {
        loadHistoryData();
    }, []);

    const loadHistoryData = async () => {
        const data = await lendingService.getAllHistory();
        setHistoryList(data);
    };

    const filteredHistory = historyList.filter((item) => {
        const kw = searchTerm.toLowerCase();
        const matchSearch =
            (item.productName || "").toLowerCase().includes(kw) ||
            (item.durableId || "").toLowerCase().includes(kw) ||
            (item.borrowerInfo || "").toLowerCase().includes(kw) ||
            (item.borrowStaff || "").toLowerCase().includes(kw) ||
            (item.returnStaff || "").toLowerCase().includes(kw);

        if (statusFilter === "RETURNED") {
            return matchSearch && (item.status === "คืนแล้ว" || item.status === "คืน");
        }
        if (statusFilter === "ACTIVE") {
            return matchSearch && item.status !== "คืนแล้ว" && item.status !== "คืน";
        }
        return matchSearch;
    });

    const getStatusBadgeStyle = (status: string): CSSProperties => {
        if (status === "คืนแล้ว" || status === "คืน") {
            return {
                backgroundColor: "#dcfce7",
                color: "#15803d",
                padding: "4px 12px",
                borderRadius: "999px",
                fontSize: "0.82rem",
                fontWeight: 600,
                display: "inline-block",
            };
        }
        if (status === "ถูกเบิก" || status === "เบิก") {
            return {
                backgroundColor: "#fef3c7",
                color: "#b45309",
                padding: "4px 12px",
                borderRadius: "999px",
                fontSize: "0.82rem",
                fontWeight: 600,
                display: "inline-block",
            };
        }
        return {
            backgroundColor: "#fee2e2",
            color: "#b91c1c",
            padding: "4px 12px",
            borderRadius: "999px",
            fontSize: "0.82rem",
            fontWeight: 600,
            display: "inline-block",
        };
    };

    return (
        <div style={{ padding: "24px", fontFamily: "'Prompt', 'Sarabun', sans-serif" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 700, color: "#1f2937" }}>
                        ประวัติการยืม-คืนครุภัณฑ์คอมพิวเตอร์
                    </h2>
                    <p style={{ margin: "4px 0 0", color: "#6b7280", fontSize: "0.9rem" }}>
                        ตรวจสอบรายการยืม-เบิก และประวัติการรับคืนอุปกรณ์ย้อนหลังทั้งหมด
                    </p>
                </div>

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <button
                        type="button"
                        onClick={() => setStatusFilter("ALL")}
                        style={{
                            padding: "8px 16px",
                            borderRadius: "8px",
                            border: "1px solid #d1d5db",
                            backgroundColor: statusFilter === "ALL" ? "#1f2937" : "#ffffff",
                            color: statusFilter === "ALL" ? "#ffffff" : "#374151",
                            fontWeight: 600,
                            cursor: "pointer",
                        }}
                    >
                        ทั้งหมด ({historyList.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setStatusFilter("ACTIVE")}
                        style={{
                            padding: "8px 16px",
                            borderRadius: "8px",
                            border: "1px solid #d1d5db",
                            backgroundColor: statusFilter === "ACTIVE" ? "#dc2626" : "#ffffff",
                            color: statusFilter === "ACTIVE" ? "#ffffff" : "#374151",
                            fontWeight: 600,
                            cursor: "pointer",
                        }}
                    >
                        กำลังยืม / เบิก
                    </button>
                    <button
                        type="button"
                        onClick={() => setStatusFilter("RETURNED")}
                        style={{
                            padding: "8px 16px",
                            borderRadius: "8px",
                            border: "1px solid #d1d5db",
                            backgroundColor: statusFilter === "RETURNED" ? "#16a34a" : "#ffffff",
                            color: statusFilter === "RETURNED" ? "#ffffff" : "#374151",
                            fontWeight: 600,
                            cursor: "pointer",
                        }}
                    >
                        คืนแล้ว
                    </button>
                </div>
            </div>

            <div style={{ backgroundColor: "#ffffff", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.06)", padding: "20px" }}>
                <div style={{ marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                    <input
                        type="text"
                        placeholder="ค้นหาชื่ออุปกรณ์, เลขครุภัณฑ์, ผู้ยืม หรือชื่อเจ้าหน้าที่..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: "360px",
                            maxWidth: "100%",
                            height: "40px",
                            padding: "0 14px",
                            borderRadius: "8px",
                            border: "1px solid #d1d5db",
                            fontSize: "0.92rem",
                        }}
                    />
                    <button
                        type="button"
                        onClick={loadHistoryData}
                        style={{
                            padding: "8px 16px",
                            borderRadius: "8px",
                            border: "1px solid #d1d5db",
                            backgroundColor: "#f9fafb",
                            color: "#374151",
                            fontWeight: 600,
                            cursor: "pointer",
                        }}
                    >
                        รีเฟรชข้อมูล
                    </button>
                </div>

                <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.9rem" }}>
                        <thead>
                            <tr style={{ backgroundColor: "#f3f4f6", color: "#374151", borderBottom: "2px solid #e5e7eb" }}>
                                <th style={{ padding: "12px 14px" }}>ชื่ออุปกรณ์</th>
                                <th style={{ padding: "12px 14px" }}>เลขครุภัณฑ์</th>
                                <th style={{ padding: "12px 14px" }}>ผู้ยืม / หน่วยงาน</th>
                                <th style={{ padding: "12px 14px" }}>วันที่ยืม</th>
                                <th style={{ padding: "12px 14px" }}>วันที่คืน</th>
                                <th style={{ padding: "12px 14px" }}>ผู้ทำรายการ / ผู้รับคืน</th>
                                <th style={{ padding: "12px 14px" }}>สถานะ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredHistory.map((row, index) => (
                                <tr key={row.historyId || index} style={{ borderBottom: "1px solid #e5e7eb" }}>
                                    <td style={{ padding: "12px 14px", fontWeight: 600, color: "#111827" }}>{row.productName}</td>
                                    <td style={{ padding: "12px 14px", color: "#4b5563" }}>{row.durableId}</td>
                                    <td style={{ padding: "12px 14px", color: "#374151" }}>{row.borrowerInfo}</td>
                                    <td style={{ padding: "12px 14px", color: "#4b5563" }}>{row.borrowDate}</td>
                                    <td style={{ padding: "12px 14px", color: "#4b5563" }}>{row.returnDate}</td>
                                    <td style={{ padding: "12px 14px", color: "#374151" }}>
                                        {row.returnStaff && row.returnStaff !== "-"
                                            ? "รับคืน: " + row.returnStaff
                                            : "ผู้ให้ยืม: " + (row.borrowStaff || "-")}
                                    </td>
                                    <td style={{ padding: "12px 14px" }}>
                                        <span style={getStatusBadgeStyle(row.status)}>{row.status}</span>
                                    </td>
                                </tr>
                            ))}
                            {filteredHistory.length === 0 && (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: "center", padding: "32px", color: "#9ca3af" }}>
                                        ไม่พบข้อมูลประวัติการยืม-คืน
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default FrmreturnequipmentITmen;