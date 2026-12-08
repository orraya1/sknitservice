import * as React from "react";
import { useState } from "react";

interface AddEquipmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd?: (newItem: {
        name: string;
        category: string;
        assetNumber: string;
        imageUrl: string;
    }) => void;
}

const AddEquipmentModal: React.FC<AddEquipmentModalProps> = ({ isOpen, onClose, onAdd }) => {
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [assetNumber, setAssetNumber] = useState('');
    const [imageUrl, setImageUrl] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (onAdd) {
            onAdd({ name, category, assetNumber, imageUrl });
        }
        setName('');
        setCategory('');
        setAssetNumber('');
        setImageUrl('');
        onClose();
    };

    return (
        <div style={styles.backdrop}>
            <div style={styles.modal}>
                <div style={styles.header}>
                    <h3 style={styles.title}>เพิ่มอุปกรณ์ใหม่</h3>
                    <button type="button" onClick={onClose} style={styles.closeBtn}>×</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={styles.formGroup}>
                        <label style={styles.label}>ชื่ออุปกรณ์ <span style={styles.required}>*</span></label>
                        <input
                            type="text"
                            required
                            placeholder="เช่น เครื่องคอมพิวเตอร์ Lenovo"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>ประเภทอุปกรณ์ <span style={styles.required}>*</span></label>
                        <select
                            required
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            style={styles.input}
                        >
                            <option value="">เลือกประเภท</option>
                            <option value="อุปกรณ์คอมพิวเตอร์">อุปกรณ์คอมพิวเตอร์</option>
                            <option value="ปริ้นเตอร์/สแกนเนอร์">ปริ้นเตอร์/สแกนเนอร์</option>
                            <option value="โปรเจกเตอร์">โปรเจกเตอร์</option>
                            <option value="อุปกรณ์เครือข่าย">อุปกรณ์เครือข่าย</option>
                            <option value="อื่นๆ">อื่นๆ</option>
                        </select>
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>เลขครุภัณฑ์ <span style={styles.required}>*</span></label>
                        <input
                            type="text"
                            required
                            placeholder="เช่น INV-2024-001"
                            value={assetNumber}
                            onChange={(e) => setAssetNumber(e.target.value)}
                            style={styles.input}
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>URL รูปภาพ</label>
                        <input
                            type="text"
                            placeholder="https://example.com/image.jpg"
                            value={imageUrl}
                            onChange={(e) => setImageUrl(e.target.value)}
                            style={styles.input}
                        />
                        <small style={styles.helperText}>ใส่ลิงก์รูปภาพจาก Google Drive หรือเว็บไซต์อื่น (ถ้ามี)</small>
                    </div>

                    <div style={styles.footer}>
                        <button type="button" onClick={onClose} style={styles.cancelBtn}>ยกเลิก</button>
                        <button type="submit" style={styles.submitBtn}>เพิ่มอุปกรณ์</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const styles: { [key: string]: React.CSSProperties } = {
    backdrop: {
        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex',
        justifyContent: 'center', alignItems: 'center', zIndex: 9999,
    },
    modal: {
        backgroundColor: '#ffffff', width: '480px', maxWidth: '92%',
        borderRadius: '14px', padding: '28px 32px',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)',
        fontFamily: "'Prompt', 'Sarabun', sans-serif",
    },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px' },
    title: { margin: 0, fontSize: '1.35rem', fontWeight: 700, color: '#1f2937' },
    closeBtn: { background: 'none', border: 'none', fontSize: '1.5rem', color: '#9ca3af', cursor: 'pointer', lineHeight: 1 },
    formGroup: { marginBottom: '18px' },
    label: { display: 'block', fontSize: '0.95rem', fontWeight: 600, color: '#374151', marginBottom: '8px' },
    required: { color: '#ef4444' },
    input: {
        width: '100%', height: '44px', padding: '0 14px', borderRadius: '8px',
        border: '1px solid #d1d5db', fontSize: '0.95rem', color: '#111827',
        backgroundColor: '#ffffff', boxSizing: 'border-box', outline: 'none',
    },
    helperText: { display: 'block', marginTop: '6px', fontSize: '0.8rem', color: '#9ca3af' },
    footer: { display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '28px' },
    cancelBtn: {
        padding: '10px 24px', borderRadius: '8px', border: 'none',
        backgroundColor: '#e5e7eb', color: '#374151', fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer',
    },
    submitBtn: {
        padding: '10px 24px', borderRadius: '8px', border: 'none',
        backgroundColor: '#10b981', color: '#ffffff', fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer',
    },
};

export default AddEquipmentModal;