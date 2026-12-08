import * as React from "react";
import { useState, useEffect } from "react";
import { EquipmentItem } from "./lendingService";

interface BorrowEquipmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    equipment: EquipmentItem | null;
    onConfirm: (borrowData: {
        lendId: string;
        borrowType: string;
        borrowerName: string;
        department: string;
        phone: string;
        dueDate: string;
        staff: string;
    }) => void;
}

const BorrowEquipmentModal: React.FC<BorrowEquipmentModalProps> = ({
    isOpen,
    onClose,
    equipment,
    onConfirm,
}) => {
    const [borrowType, setBorrowType] = useState('ยืม (มีกำหนดคืน)');
    const [borrowerName, setBorrowerName] = useState('');
    const [department, setDepartment] = useState('');
    const [phone, setPhone] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [staff, setStaff] = useState('');

    useEffect(() => {
        if (isOpen) {
            setBorrowType('ยืม (มีกำหนดคืน)');
            setBorrowerName('');
            setDepartment('');
            setPhone('');
            setDueDate('');
            setStaff('');
        }
    }, [isOpen, equipment]);

    if (!isOpen || !equipment) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onConfirm({
            lendId: equipment.Lendid,
            borrowType,
            borrowerName,
            department,
            phone,
            dueDate,
            staff,
        });
        onClose();
    };

    return (
        <div style={styles.backdrop}>
            <div style={styles.modal}>
                <div style={styles.header}>
                    <h3 style={styles.title}>ทำรายการ ยืมอุปกรณ์</h3>
                    <button type="button" onClick={onClose} style={styles.closeBtn}>
                        ×
                    </button>
                </div>

                <div style={styles.deviceBanner}>
                    อุปกรณ์: <strong>{equipment.Productname || 'ไม่ระบุชื่ออุปกรณ์'}</strong>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>
                            ประเภทรายการ <span style={styles.required}>*</span>
                        </label>
                        <select
                            required
                            value={borrowType}
                            onChange={(e) => setBorrowType(e.target.value)}
                            style={styles.input}
                        >
                            <option value="ยืม (มีกำหนดคืน)">ยืม (มีกำหนดคืน)</option>
                            <option value="เบิกใช้งาน">เบิกใช้งาน</option>
                        </select>
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>
                            ชื่อผู้ยืม/ผู้เบิก <span style={styles.required}>*</span>
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="ชื่อ-นามสกุล"
                            value={borrowerName}
                            onChange={(e) => setBorrowerName(e.target.value)}
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>
                            หน่วยงาน <span style={styles.required}>*</span>
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="เช่น OPD, IPD, ER"
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>
                            เบอร์โทรหน่วยงาน <span style={styles.required}>*</span>
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="เช่น 8741"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>
                            วันที่คาดว่าจะคืน <span style={styles.required}>*</span>
                        </label>
                        <input
                            type="date"
                            required={borrowType === 'ยืม (มีกำหนดคืน)'}
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>
                            เจ้าหน้าที่ผู้ทำรายการ <span style={styles.required}>*</span>
                        </label>
                        <select
                            required
                            value={staff}
                            onChange={(e) => setStaff(e.target.value)}
                            style={styles.input}
                        >
                            <option value="">เลือกเจ้าหน้าที่</option>
                            <option value="สุนารี ดวงปากดี">สุนารี ดวงปากดี</option>
                            <option value="กนิษฐา พรหมสาขา ณ สกลนคร">กนิษฐา พรหมสาขา ณ สกลนคร</option>
                            <option value="สาระภี งิ้วสุภา">สาระภี งิ้วสุภา</option>
                        </select>
                    </div>

                    <div style={styles.footer}>
                        <button type="button" onClick={onClose} style={styles.cancelBtn}>
                            ยกเลิก
                        </button>
                        <button type="submit" style={styles.submitBtn}>
                            ยืนยันทำรายการ
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const styles: { [key: string]: React.CSSProperties } = {
    backdrop: {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
    },
    modal: {
        backgroundColor: '#ffffff',
        width: '480px',
        maxWidth: '92%',
        maxHeight: '90vh',
        overflowY: 'auto',
        borderRadius: '14px',
        padding: '26px 30px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)',
        fontFamily: "'Prompt', 'Sarabun', sans-serif",
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
    },
    title: {
        margin: 0,
        fontSize: '1.35rem',
        fontWeight: 700,
        color: '#1f2937',
    },
    closeBtn: {
        background: 'none',
        border: 'none',
        fontSize: '1.5rem',
        color: '#9ca3af',
        cursor: 'pointer',
        lineHeight: 1,
    },
    deviceBanner: {
        backgroundColor: '#fef3c7',
        border: '1px solid #fde68a',
        color: '#d97706',
        padding: '12px 16px',
        borderRadius: '8px',
        fontSize: '0.95rem',
        marginBottom: '18px',
    },
    formGroup: {
        marginBottom: '16px',
    },
    label: {
        display: 'block',
        fontSize: '0.92rem',
        fontWeight: 600,
        color: '#374151',
        marginBottom: '6px',
    },
    required: {
        color: '#ef4444',
    },
    input: {
        width: '100%',
        height: '42px',
        padding: '0 14px',
        borderRadius: '8px',
        border: '1px solid #d1d5db',
        fontSize: '0.95rem',
        color: '#111827',
        backgroundColor: '#ffffff',
        boxSizing: 'border-box',
        outline: 'none',
    },
    footer: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '12px',
        marginTop: '24px',
    },
    cancelBtn: {
        padding: '10px 22px',
        borderRadius: '8px',
        border: 'none',
        backgroundColor: '#e5e7eb',
        color: '#374151',
        fontSize: '0.95rem',
        fontWeight: 600,
        cursor: 'pointer',
    },
    submitBtn: {
        padding: '10px 22px',
        borderRadius: '8px',
        border: 'none',
        backgroundColor: '#0284c7',
        color: '#ffffff',
        fontSize: '0.95rem',
        fontWeight: 600,
        cursor: 'pointer',
    },
};

export default BorrowEquipmentModal;