import { FC, useState, useEffect } from "react";
import { Modal } from "antd";
import axios from "axios";
import API from "../../../Configs/config";
import FrmITmenadd from "./FrmlendingITmenAdd";
import { toast } from "react-toastify";
import "./Lending.css";
import equipments235 from "./equipments_235.json";

const ALL_235_EQUIPMENTS = (Array.isArray(equipments235) ? equipments235 : [])
    .filter((item: any) => !Array.isArray(item.lines) || item.lines.length > 0) // กรองรายการที่ lines ว่างเปล่าออก
    .map((item: any) => {
        // กรณีข้อมูลใน JSON เป็นโครงสร้างแบบ lines: [...] และ img: "..."
        if (Array.isArray(item.lines)) {
            const lines = item.lines;
            const durableLine = lines.find((l: string) => l.startsWith("เลขครุภัณฑ์:")) || "";
            const userLine = lines.find((l: string) => l.startsWith("ผู้ใช้:")) || "";
            const dateLine = lines.find((l: string) => l.startsWith("วันที่:")) || "";
            const dueLine = lines.find((l: string) => l.startsWith("กำหนดคืน:")) || "";

            return {
                Lendid: item.id,
                Durableid: durableLine ? durableLine.replace("เลขครุภัณฑ์:", "").trim() : "-",
                Productname: lines[0] || "ไม่ระบุชื่ออุปกรณ์",
                Categoryname: lines[2] || "อุปกรณ์คอมพิวเตอร์",
                Lendstatus: lines[1] || "พร้อมให้ยืม",
                fullname_lend: userLine ? userLine.replace("ผู้ใช้:", "").trim() : "",
                Lendtitle: "",
                startDate: dateLine ? dateLine.replace("วันที่:", "").trim() : "",
                OutDate: dueLine ? dueLine.replace("กำหนดคืน:", "").trim() : "",
                imageUrl: item.img || "",
            };
        }

        // กรณีข้อมูลรูปแบบเดิม
        let cleanImage = item.imageUrl || "";
        if (cleanImage.includes("drive.google.com/thumbnail?id=")) {
            const idMatch = cleanImage.match(/id=([^&]+)/);
            if (idMatch) {
                cleanImage = `https://lh3.googleusercontent.com/d/${idMatch[1]}=w500`;
            }
        }

        return {
            Lendid: item.id || item.Lendid,
            Durableid: item.inventory_number === "-" ? (item.id || "-") : (item.inventory_number || item.Durableid || "-"),
            Productname: item.name || item.Productname,
            Categoryname: item.type || item.Categoryname || "อุปกรณ์คอมพิวเตอร์",
            Lendstatus: item.status || item.Lendstatus,
            fullname_lend: item.borrowerName === "-" ? "" : (item.borrowerName || item.fullname_lend || ""),
            Lendtitle: item.Lendtitle || "",
            startDate: item.borrowDate === "-" ? "" : (item.borrowDate || item.startDate || ""),
            OutDate: item.dueDate === "-" ? "" : (item.dueDate || item.OutDate || ""),
            imageUrl: cleanImage,
        };
    });

const FrmlendingITmen: FC = () => {
    const txtinput = { Categoryid: "", Categoryname: "" };
    const [inputdata] = useState(txtinput);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [rawList, setRawList] = useState<any[]>([]);
    const [datadetail, setDatadetail] = useState([] as any);
    const [countS, setCountS] = useState(0);
    const [reload, setReload] = useState<boolean>(false);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const showModal = () => {
        setDatadetail([]);
        setCountS(0);
        setOpen(true);
    };

    const handleOk = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setCountS(countS + 1);
        }, 3000);
    };

    const handleCancel = () => {
        setOpen(false);
        setCountS(0);
    };

    useEffect(() => {
        Showdata();
    }, [inputdata.Categoryid, reload]);

    async function ShoweditLend(Lendid: string) {
        const localFound = rawList.find((item) => item.Lendid === Lendid);
        if (localFound && String(Lendid).startsWith("IT")) {
            setDatadetail([localFound]);
            setOpen(true);
            return;
        }

        axios
            .get(API.returnURL.url + "Lending/Showedit?Lendid=" + Lendid)
            .then(function (response) {
                setDatadetail(response.data);
                setOpen(true);
            })
            .catch(() => {
                setDatadetail(localFound ? [localFound] : []);
                setOpen(true);
            });
    }

    async function Showdata() {
        axios
            .get(
                API.returnURL.url +
                "Lending?userID=" +
                sessionStorage.getItem("sessID") +
                "&str=" +
                sessionStorage.getItem("sessStr")
            )
            .then(function (response) {
                const apiData = Array.isArray(response.data) ? response.data : [];
                setRawList([...ALL_235_EQUIPMENTS, ...apiData]);
            })
            .catch(() => {
                setRawList(ALL_235_EQUIPMENTS);
            });
    }

    async function DeleteOffice(ID: string) {
        const confirm = window.confirm("คุณต้องการลบรายการนี้หรือไม่ ?");
        if (confirm === true) {
            if (String(ID).startsWith("IT")) {
                setRawList((prev) => prev.filter((item) => item.Lendid !== ID));
                toast.success("ลบรายการจำลองเรียบร้อย");
                return;
            }
            axios
                .delete(API.returnURL.url + "Lending/Delete?Lendid=" + ID, {
                    headers: { "Content-Type": "application/json" },
                })
                .then(() => {
                    toast.success("ทำการลบอุปกรณ์เรียบร้อย");
                    Showdata();
                })
                .catch((error) => {
                    console.error("Error deleting Hardware", error);
                });
        }
    }

    const filteredList = rawList.filter((item) => {
        const keyword = searchTerm.toLowerCase();
        const matchSearch =
            (item.Productname || "").toLowerCase().includes(keyword) ||
            (item.Durableid || "").toLowerCase().includes(keyword) ||
            (item.fullname_lend || "").toLowerCase().includes(keyword);

        const status = (item.Lendstatus || "").trim();
        if (statusFilter === "AVAILABLE") {
            return matchSearch && (status === "คืน" || status === "พร้อมให้ยืม");
        }
        if (statusFilter === "BORROWED") {
            return matchSearch && (status === "ยืม" || status === "ถูกยืม");
        }
        if (statusFilter === "WITHDRAWN") {
            return matchSearch && (status === "ถูกเบิก" || status === "เบิก" || status === "จองไว้");
        }
        return matchSearch;
    });

    const countAll = rawList.length;
    const countAvailable = rawList.filter((i) => ["คืน", "พร้อมให้ยืม"].includes((i.Lendstatus || "").trim())).length;
    const countBorrowed = rawList.filter((i) => ["ยืม", "ถูกยืม"].includes((i.Lendstatus || "").trim())).length;
    const countWithdrawn = rawList.filter((i) => ["ถูกเบิก", "เบิก", "จองไว้"].includes((i.Lendstatus || "").trim())).length;

    const getDeviceImage = (row: any) => {
        if (row.imageUrl) return row.imageUrl;
        const name = (row.Productname || "").toLowerCase();
        if (name.includes("อ่านบัตร")) {
            return "https://cdn-icons-png.flaticon.com/512/2933/2933245.png";
        }
        if (name.includes("ปลั๊ก")) {
            return "https://cdn-icons-png.flaticon.com/512/3659/3659898.png";
        }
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

                    <button type="button" className="gas-add-btn" onClick={showModal}>
                        เพิ่มอุปกรณ์ใหม่
                    </button>
                </div>

                <div className="gas-card-grid">
                    {filteredList.map((row: any, index: number) => {
                        const st = (row.Lendstatus || "").trim();
                        const isBorrowedOrWithdrawn =
                            st === "ยืม" || st === "ถูกยืม" || st === "ถูกเบิก" || st === "เบิก" || st === "จองไว้";

                        return (
                            <div
                                className="gas-card"
                                key={row.Lendid || index}
                                onClick={() => ShoweditLend(row.Lendid)}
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
                                            onClick={() => ShoweditLend(row.Lendid)}
                                        >
                                            จัดการ / ยืม-คืน
                                        </button>
                                        {row.Lendid && (
                                            <button
                                                type="button"
                                                className="gas-action-del"
                                                onClick={() => DeleteOffice(row.Lendid)}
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

            <Modal
                open={open}
                title="จัดการข้อมูลยืม-คืนครุภัณฑ์"
                onOk={handleOk}
                onCancel={handleCancel}
                width={"60%"}
                className="show-entries"
                footer={[]}
            >
                <FrmITmenadd
                    datadetail={datadetail}
                    countS={countS}
                    setReload={setReload}
                    reload={reload}
                />
            </Modal>
        </div>
    );
};

export default FrmlendingITmen;