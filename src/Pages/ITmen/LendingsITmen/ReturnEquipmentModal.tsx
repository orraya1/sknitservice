import * as React from "react";
import { FC, useState, useEffect, FormEvent, CSSProperties } from "react";
import { EquipmentItem } from "./lendingService";

interface ReturnEquipmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    equipment: EquipmentItem | null;
    onConfirmReturn: (returnData: { lendId: string; staff: string }) => void;
}

const ReturnEquipmentModal: FC<ReturnEquipmentModalProps> = ({
    isOpen,
    onClose,
    equipment,
    onConfirmReturn,
}) => {
    const [staff, setStaff] = useState("");

    useEffect(() => {
        if (isOpen) {
            setStaff("");
        }
    }, [isOpen]);

    if (!isOpen || !equipment) return null;

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!staff) return;
        onConfirmReturn({
            lendId: equipment.Lendid,
            staff,
        });
        onClose();
    };

    return (
        <div style={styles.backdrop}>
            <div style={styles.modal}>
                <div style={styles.header}>
                    <h3 style={styles.title}>ยืนยันการคืนอุปกรณ์</h3>
                    <button type="button" onClick={onClose} style={styles.closeBtn}>
                        ×
                    </button>
                </div>

                <div style={styles.deviceBanner}>
                    คุณต้องการบันทึกการคืนอุปกรณ์ <strong>{equipment.Productname || "ไม่ระบุชื่ออุปกรณ์"}</strong> ใช่หรือไม่?
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>
                            เจ้าหน้าที่ผู้รับคืน <span style={styles.required}>*</span>
                        </label>
                        <select
                            required
                            value={staff}
                            onChange={(e) => setStaff(e.target.value)}
                            style={styles.input}
                        >
                            <option value="">เลือกเจ้าหน้าที่</option>
                            <option value="สุมาลี ดวงปากดี">สุมาลี ดวงปากดี</option>
                            <option value="กนิษฐา พรหมสาขา ณ สกลนคร">กนิษฐา พรหมสาขา ณ สกลนคร</option>
                            <option value="เสาวนีย์ วิงสุภา">เสาวนีย์ วิงสุภา</option>
                        </select>
                    </div>

                    <div style={styles.footer}>
                        <button type="button" onClick={onClose} style={styles.cancelBtn}>
                            ยกเลิก
                        </button>
                        <button type="submit" style={styles.submitBtn}>
                            ยืนยันการคืน
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const styles: Record<string, CSSProperties> = {
    backdrop: {
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "16px",
        fontFamily: "'Prompt', 'Sarabun', sans-serif",
    },
    modal: {
        backgroundColor: "#ffffff",
        borderRadius: "12px",
        width: "100%",
        maxWidth: "460px",
        padding: "24px",
        boxShadow: "0 20px 30px rgba(0, 0, 0, 0.2)",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #e5e7eb",
        paddingBottom: "12px",
        marginBottom: "16px",
    },
    title: {
        margin: 0,
        fontSize: "1.2rem",
        fontWeight: 700,
        color: "#1f2937",
    },
    closeBtn: {
        background: "none",
        border: "none",
        fontSize: "1.6rem",
        color: "#6b7280",
        cursor: "pointer",
        lineHeight: 1,
    },
    deviceBanner: {
        backgroundColor: "#ecfdf5",
        border: "1px solid #a7f3d0",
        borderRadius: "8px",
        padding: "12px 14px",
        marginBottom: "18px",
        fontSize: "0.95rem",
        color: "#065f46",
        lineHeight: 1.5,
    },
    formGroup: {
        marginBottom: "16px",
    },
    label: {
        display: "block",
        fontSize: "0.9rem",
        fontWeight: 600,
        color: "#374151",
        marginBottom: "6px",
    },
    required: {
        color: "#dc2626",
    },
    input: {
        width: "100%",
        height: "42px",
        padding: "0 12px",
        borderRadius: "8px",
        border: "1px solid #d1d5db",
        fontSize: "0.95rem",
        color: "#111827",
        boxSizing: "border-box",
        backgroundColor: "#ffffff",
    },
    footer: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "10px",
        marginTop: "20px",
        paddingTop: "14px",
        borderTop: "1px solid #e5e7eb",
    },
    cancelBtn: {
        padding: "9px 18px",
        borderRadius: "8px",
        border: "1px solid #d1d5db",
        backgroundColor: "#ffffff",
        color: "#374151",
        fontWeight: 600,
        cursor: "pointer",
    },
    submitBtn: {
        padding: "9px 20px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: "#16a34a",
        color: "#ffffff",
        fontWeight: 600,
        cursor: "pointer",
    },
};

export default ReturnEquipmentModal;