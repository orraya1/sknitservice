import * as React from "react";
import { FC, useState, useEffect } from "react";
// @ts-expect-error moduleResolution
import { toast } from "react-toastify";
import "./Lending.css";
import { lendingService, EquipmentItem } from "./lendingService";
import AddEquipmentModal from "./AddEquipmentModal";
import BorrowEquipmentModal from "./BorrowEquipmentModal";
import ReturnEquipmentModal from "./ReturnEquipmentModal";

const FrmlendingITmen: FC = () => {
    const [rawList, setRawList] = useState<EquipmentItem[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isBorrowOpen, setIsBorrowOpen] = useState(false);
    const [isReturnOpen, setIsReturnOpen] = useState(false);
    const [selectedEquipment, setSelectedEquipment] = useState<EquipmentItem | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const data = await lendingService.getAllEquipments();
        setRawList(data);
    };

    const handleCardAction = (row: EquipmentItem) => {
        const st = (row.Lendstatus || "").trim();
        const isBorrowedOrWithdrawn =
            st === "ยืม" || st === "ถูกยืม" || st === "ถูกเบิก" || st === "เบิก" || st === "จองไว้";

        setSelectedEquipment(row);
        if (isBorrowedOrWithdrawn) {
            setIsReturnOpen(true);
        } else {
            setIsBorrowOpen(true);
        }
    };

    const handleAddEquipment = async (newItem: {
        name: string;
        category: string;
        assetNumber: string;
        imageUrl: string;
    }) => {
        const created = await lendingService.addEquipment(newItem);
        setRawList((prev) => [created, ...prev]);
        toast.success("เพิ่มอุปกรณ์ใหม่เรียบร้อย");
    };

    const handleConfirmBorrow = async (borrowData: {
        lendId: string;
        borrowType: string;
        borrowerName: string;
        department: string;
        phone: string;
        dueDate: string;
        staff: string;
    }) => {
        const { updatedFields, isWithdraw } = await lendingService.borrowEquipment(
            selectedEquipment,
            borrowData
        );

        setRawList((prev) =>
            prev.map((item) =>
                String(item.Lendid) === String(borrowData.lendId)
                    ? { ...item, ...updatedFields }
                    : item
            )
        );
        toast.success(`บันทึกการ${isWithdraw ? "เบิก" : "ยืม"}อุปกรณ์เรียบร้อย`);
    };

    const handleConfirmReturn = async (returnData: { lendId: string; staff: string }) => {
        const updatedFields = await lendingService.returnEquipment(selectedEquipment, returnData);

        setRawList((prev) =>
            prev.map((item) =>
                String(item.Lendid) === String(returnData.lendId)
                    ? { ...item, ...updatedFields }
                    : item
            )
        );
        toast.success("รับคืนอุปกรณ์เรียบร้อย");
    };

    const handleDelete = async (id: string) => {
        if (window.confirm("คุณต้องการลบรายการนี้หรือไม่ ?")) {
            await lendingService.deleteEquipment(id);
            setRawList((prev) => prev.filter((item) => String(item.Lendid) !== String(id)));
            toast.success("ลบรายการเรียบร้อย");
        }
    };

    const filteredList = rawList.filter((item) => {
        const keyword = searchTerm.toLowerCase();
        const matchSearch =
            (item.Productname || "").toLowerCase().includes(keyword) ||
            (item.Durableid || "").toLowerCase().includes(keyword) ||
            (item.fullname_lend || "").toLowerCase().includes(keyword);

        const status = (item.Lendstatus || "").trim();
        if (statusFilter === "AVAILABLE") return matchSearch && (status === "คืน" || status === "พร้อมให้ยืม");
        if (statusFilter === "BORROWED") return matchSearch && (status === "ยืม" || status === "ถูกยืม");
        if (statusFilter === "WITHDRAWN") return matchSearch && (status === "ถูกเบิก" || status === "เบิก" || status === "จองไว้");
        return matchSearch;
    });

    const countAll = rawList.length;
    const countAvailable = rawList.filter((i) => ["คืน", "พร้อมให้ยืม"].includes((i.Lendstatus || "").trim())).length;
    const countBorrowed = rawList.filter((i) => ["ยืม", "ถูกยืม"].includes((i.Lendstatus || "").trim())).length;
    const countWithdrawn = rawList.filter((i) => ["ถูกเบิก", "เบิก", "จองไว้"].includes((i.Lendstatus || "").trim())).length;

    const getDeviceImage = (row: EquipmentItem) => {
        if (row.imageUrl) return row.imageUrl;
        const name = (row.Productname || "").toLowerCase();
        if (name.includes("อ่านบัตร")) return "https://cdn-icons-png.flaticon.com/512/2933/2933245.png";
        if (name.includes("ปลั๊ก")) return "https://cdn-icons-png.flaticon.com/512/3659/3659898.png";
        if (name.includes("print") || name.includes("scan") || name.includes("ปริ้น")) {
            return "https://cdn-icons-png.flaticon.com/512/3022/3022251.png";
        }
        return "https://cdn-icons-png.flaticon.com/512/428/428001.png";
    };

    const renderStatusBadge = (status: string) => {
        const st = (status || "").trim();
        if (st === "คืน" || st === "พร้อมให้ยืม") {
            return <span className="gas-badge gas-badge-available">พร้อมให้ยืม</span>;
        }
        if (st === "ยืม" || st === "ถูกยืม") {
            return <span className="gas-badge gas-badge-borrowed">ถูกยืม</span>;
        }
        return <span className="gas-badge gas-badge-withdrawn">{st === "จองไว้" ? "ถูกเบิก" : st || "ถูกเบิก"}</span>;
    };

    return (
        <div className="gas-lending-wrapper">
            <div className="gas-main-container">
                <div className="gas-toolbar">
                    <div className="gas-search-box">
                        <input
                            type="text"
                            className="gas-search-input"
                            placeholder="ค้นหาชื่ออุปกรณ์หรือเลขครุภัณฑ์..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="gas-filter-group">
                        <button
                            type="button"
                            className={`gas-filter-btn ${statusFilter === "ALL" ? "active" : ""}`}
                            onClick={() => setStatusFilter("ALL")}
                        >
                            อุปกรณ์ทั้งหมด ({countAll})
                        </button>
                        <button
                            type="button"
                            className={`gas-filter-btn ${statusFilter === "AVAILABLE" ? "active" : ""}`}
                            onClick={() => setStatusFilter("AVAILABLE")}
                        >
                            พร้อมให้ยืม ({countAvailable})
                        </button>
                        <button
                            type="button"
                            className={`gas-filter-btn ${statusFilter === "BORROWED" ? "active" : ""}`}
                            onClick={() => setStatusFilter("BORROWED")}
                        >
                            ถูกยืม ({countBorrowed})
                        </button>
                        <button
                            type="button"
                            className={`gas-filter-btn ${statusFilter === "WITHDRAWN" ? "active" : ""}`}
                            onClick={() => setStatusFilter("WITHDRAWN")}
                        >
                            ถูกเบิก ({countWithdrawn})
                        </button>
                    </div>

                    <button type="button" className="gas-add-btn" onClick={() => setIsAddOpen(true)}>
                        เพิ่มอุปกรณ์ใหม่
                    </button>
                </div>

                <div className="gas-card-grid">
                    {filteredList.map((row, index) => {
                        const st = (row.Lendstatus || "").trim();
                        const isBorrowedOrWithdrawn =
                            st === "ยืม" || st === "ถูกยืม" || st === "ถูกเบิก" || st === "เบิก" || st === "จองไว้";

                        return (
                            <div
                                className="gas-card"
                                key={row.Lendid || index}
                                onClick={() => handleCardAction(row)}
                            >
                                <div className="gas-card-image-wrap">
                                    <img
                                        src={getDeviceImage(row)}
                                        alt={row.Productname}
                                        loading="lazy"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src =
                                                "https://cdn-icons-png.flaticon.com/512/428/428001.png";
                                        }}
                                    />
                                </div>

                                <div className="gas-card-content">
                                    <div className="gas-card-title-row">
                                        <h3 className="gas-card-title">
                                            {row.Productname || "ไม่ระบุชื่ออุปกรณ์"}
                                        </h3>
                                        {renderStatusBadge(row.Lendstatus)}
                                    </div>

                                    <div className="gas-card-category">
                                        {row.Categoryname || "อุปกรณ์คอมพิวเตอร์"}
                                    </div>
                                    <div className="gas-card-durable-id">
                                        เลขครุภัณฑ์: {row.Durableid || "-"}
                                    </div>

                                    {isBorrowedOrWithdrawn && (
                                        <div className="gas-borrower-box">
                                            <div>
                                                <strong>ผู้ใช้:</strong> {row.fullname_lend || "-"}{" "}
                                                {row.Lendtitle ? `(${row.Lendtitle})` : ""}
                                            </div>
                                            <div>
                                                <strong>วันที่:</strong>{" "}
                                                {row.startDate
                                                    ? row.startDate.includes("T")
                                                        ? row.startDate.split("T")[0]
                                                        : row.startDate
                                                    : "-"}
                                            </div>
                                            <div className="gas-due-date">
                                                <strong>กำหนดคืน:</strong>{" "}
                                                {row.OutDate
                                                    ? row.OutDate.includes("T")
                                                        ? row.OutDate.split("T")[0]
                                                        : row.OutDate
                                                    : "-"}
                                            </div>
                                        </div>
                                    )}

                                    <div
                                        className="gas-card-actions"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <button
                                            type="button"
                                            className="gas-action-edit"
                                            onClick={() => handleCardAction(row)}
                                        >
                                            {isBorrowedOrWithdrawn ? "รับคืนอุปกรณ์" : "ยืม / เบิก"}
                                        </button>
                                        {row.Lendid && (
                                            <button
                                                type="button"
                                                className="gas-action-del"
                                                onClick={() => handleDelete(row.Lendid)}
                                            >
                                                ลบ
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {filteredList.length === 0 && (
                    <div className="gas-empty-state">
                        ไม่พบข้อมูลครุภัณฑ์ที่ตรงกับเงื่อนไขการค้นหา
                    </div>
                )}
            </div>

            <AddEquipmentModal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                onAdd={handleAddEquipment}
            />

            <BorrowEquipmentModal
                isOpen={isBorrowOpen}
                onClose={() => setIsBorrowOpen(false)}
                equipment={selectedEquipment}
                onConfirm={handleConfirmBorrow}
            />

            <ReturnEquipmentModal
                isOpen={isReturnOpen}
                onClose={() => setIsReturnOpen(false)}
                equipment={selectedEquipment}
                onConfirmReturn={handleConfirmReturn}
            />
        </div>
    );
};

export default FrmlendingITmen;