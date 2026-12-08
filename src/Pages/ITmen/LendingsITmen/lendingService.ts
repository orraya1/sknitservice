// @ts-expect-error moduleResolution
import axios from "axios";
import API from "../../../Configs/config";
// @ts-expect-error jsonModule
import equipments235 from "./equipments_235.json";

export interface EquipmentItem {
    Lendid: string;
    Durableid: string;
    Productname: string;
    Categoryname: string;
    Lendstatus: string;
    fullname_lend: string;
    Lendtitle: string;
    startDate: string;
    OutDate: string;
    imageUrl: string;
}

export interface HistoryLogItem {
    historyId: string;
    lendId: string;
    productName: string;
    durableId: string;
    borrowerInfo: string;
    borrowDate: string;
    dueDate: string;
    returnDate: string;
    borrowStaff: string;
    returnStaff: string;
    status: string;
}

interface RawJsonItem {
    id?: string;
    Lendid?: string;
    lines?: string[];
    img?: string;
    imageUrl?: string;
    inventory_number?: string;
    Durableid?: string;
    name?: string;
    Productname?: string;
    type?: string;
    Categoryname?: string;
    status?: string;
    Lendstatus?: string;
    borrowerName?: string;
    fullname_lend?: string;
    Lendtitle?: string;
    borrowDate?: string;
    startDate?: string;
    dueDate?: string;
    OutDate?: string;
    ReturnDate?: string;
    returnDate?: string;
    endDate?: string;
    staff_lend?: string;
    Lendstaff?: string;
    staff_return?: string;
    Returnstaff?: string;
}

const STORAGE_KEYS = {
    ADDED: "skn_added_equipments",
    OVERRIDES: "skn_equipment_overrides",
    HISTORY: "skn_lending_history",
};

const getBaseEquipments = (): EquipmentItem[] => {
    const list: RawJsonItem[] = Array.isArray(equipments235) ? equipments235 : [];
    return list
        .filter((item) => !Array.isArray(item.lines) || item.lines.length > 0)
        .map((item) => {
            if (Array.isArray(item.lines)) {
                const lines = item.lines;
                const durableLine = lines.find((l) => l.startsWith("เลขครุภัณฑ์:")) || "";
                const userLine = lines.find((l) => l.startsWith("ผู้ใช้:")) || "";
                const dateLine = lines.find((l) => l.startsWith("วันที่:")) || "";
                const dueLine = lines.find((l) => l.startsWith("กำหนดคืน:")) || "";

                return {
                    Lendid: item.id || "",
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

            let cleanImage = item.imageUrl || "";
            if (cleanImage.includes("drive.google.com/thumbnail?id=")) {
                const idMatch = cleanImage.match(/id=([^&]+)/);
                if (idMatch) {
                    cleanImage = `https://lh3.googleusercontent.com/d/${idMatch[1]}=w500`;
                }
            }

            return {
                Lendid: String(item.id || item.Lendid || ""),
                Durableid: item.inventory_number === "-" ? String(item.id || "-") : (item.inventory_number || item.Durableid || "-"),
                Productname: item.name || item.Productname || "ไม่ระบุชื่ออุปกรณ์",
                Categoryname: item.type || item.Categoryname || "อุปกรณ์คอมพิวเตอร์",
                Lendstatus: item.status || item.Lendstatus || "พร้อมให้ยืม",
                fullname_lend: item.borrowerName === "-" ? "" : (item.borrowerName || item.fullname_lend || ""),
                Lendtitle: item.Lendtitle || "",
                startDate: item.borrowDate === "-" ? "" : (item.borrowDate || item.startDate || ""),
                OutDate: item.dueDate === "-" ? "" : (item.dueDate || item.OutDate || ""),
                imageUrl: cleanImage,
            };
        });
};

const getThaiDateString = (): string => {
    const now = new Date();
    const year = now.getFullYear() + 543;
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

export const lendingService = {
    async getAllEquipments(): Promise<EquipmentItem[]> {
        let localAdded: EquipmentItem[] = [];
        let localOverrides: Record<string, Partial<EquipmentItem>> = {};
        try {
            localAdded = JSON.parse(localStorage.getItem(STORAGE_KEYS.ADDED) || "[]");
            localOverrides = JSON.parse(localStorage.getItem(STORAGE_KEYS.OVERRIDES) || "{}");
        } catch {
            localAdded = [];
            localOverrides = {};
        }

        const applyOverrides = (list: EquipmentItem[]) =>
            list.map((item) =>
                localOverrides[String(item.Lendid)]
                    ? { ...item, ...localOverrides[String(item.Lendid)] }
                    : item
            );

        try {
            const response = await axios.get(
                `${API.returnURL.url}Lending?userID=${sessionStorage.getItem("sessID")}&str=${sessionStorage.getItem("sessStr")}`
            );
            const apiData: EquipmentItem[] = Array.isArray(response.data) ? response.data : [];
            return applyOverrides([...localAdded, ...getBaseEquipments(), ...apiData]);
        } catch {
            return applyOverrides([...localAdded, ...getBaseEquipments()]);
        }
    },

    async addEquipment(newItem: { name: string; category: string; assetNumber: string; imageUrl: string }): Promise<EquipmentItem> {
        const created: EquipmentItem = {
            Lendid: "NEW-" + Date.now(),
            Durableid: newItem.assetNumber || "-",
            Productname: newItem.name,
            Categoryname: newItem.category || "อุปกรณ์คอมพิวเตอร์",
            Lendstatus: "พร้อมให้ยืม",
            fullname_lend: "",
            Lendtitle: "",
            startDate: "",
            OutDate: "",
            imageUrl: newItem.imageUrl || "",
        };

        const existing: EquipmentItem[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.ADDED) || "[]");
        localStorage.setItem(STORAGE_KEYS.ADDED, JSON.stringify([created, ...existing]));
        return created;
    },

    async borrowEquipment(
        equipment: EquipmentItem | null,
        borrowData: {
            lendId: string;
            borrowType: string;
            borrowerName: string;
            department: string;
            phone: string;
            dueDate: string;
            staff: string;
        }
    ) {
        const todayStr = getThaiDateString();
        const isWithdraw = borrowData.borrowType.includes("เบิก");
        const newStatus = isWithdraw ? "ถูกเบิก" : "ถูกยืม";
        const borrowerText = `${borrowData.borrowerName} (${borrowData.department}${borrowData.phone ? `, โทร: ${borrowData.phone}` : ""})`;

        let formattedDue = "-";
        if (borrowData.dueDate) {
            const parts = borrowData.dueDate.split("-");
            if (parts.length === 3) {
                const y = parseInt(parts[0], 10);
                formattedDue = `${y < 2400 ? y + 543 : y}-${parts[1]}-${parts[2]}`;
            } else {
                formattedDue = borrowData.dueDate;
            }
        }

        const updatedFields: Partial<EquipmentItem> = {
            Lendstatus: newStatus,
            fullname_lend: borrowerText,
            startDate: todayStr,
            OutDate: isWithdraw ? "-" : formattedDue,
        };

        const overrides: Record<string, Partial<EquipmentItem>> = JSON.parse(localStorage.getItem(STORAGE_KEYS.OVERRIDES) || "{}");
        overrides[String(borrowData.lendId)] = updatedFields;
        localStorage.setItem(STORAGE_KEYS.OVERRIDES, JSON.stringify(overrides));

        const existingHistory: HistoryLogItem[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || "[]");
        const newLog: HistoryLogItem = {
            historyId: "LOG-" + Date.now(),
            lendId: borrowData.lendId,
            productName: equipment?.Productname || "-",
            durableId: equipment?.Durableid || "-",
            borrowerInfo: borrowerText,
            borrowDate: todayStr,
            dueDate: isWithdraw ? "-" : formattedDue,
            returnDate: "-",
            borrowStaff: borrowData.staff,
            returnStaff: "-",
            status: newStatus,
        };
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify([newLog, ...existingHistory]));

        return { updatedFields, isWithdraw };
    },

    async returnEquipment(equipment: EquipmentItem | null, returnData: { lendId: string; staff: string }): Promise<Partial<EquipmentItem>> {
        const todayStr = getThaiDateString();
        const updatedFields: Partial<EquipmentItem> = {
            Lendstatus: "พร้อมให้ยืม",
            fullname_lend: "",
            startDate: "",
            OutDate: "",
        };

        const overrides: Record<string, Partial<EquipmentItem>> = JSON.parse(localStorage.getItem(STORAGE_KEYS.OVERRIDES) || "{}");
        overrides[String(returnData.lendId)] = updatedFields;
        localStorage.setItem(STORAGE_KEYS.OVERRIDES, JSON.stringify(overrides));

        const existingHistory: HistoryLogItem[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || "[]");
        const idx = existingHistory.findIndex(
            (log) =>
                String(log.lendId) === String(returnData.lendId) &&
                log.status !== "คืนแล้ว" &&
                log.status !== "คืน"
        );

        if (idx !== -1) {
            existingHistory[idx] = {
                ...existingHistory[idx],
                returnDate: todayStr,
                returnStaff: returnData.staff,
                status: "คืนแล้ว",
            };
            localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(existingHistory));
        } else {
            const fallbackLog: HistoryLogItem = {
                historyId: "RET-" + Date.now(),
                lendId: returnData.lendId,
                productName: equipment?.Productname || "-",
                durableId: equipment?.Durableid || "-",
                borrowerInfo: equipment?.fullname_lend || "-",
                borrowDate: equipment?.startDate || "-",
                dueDate: equipment?.OutDate || "-",
                returnDate: todayStr,
                borrowStaff: "-",
                returnStaff: returnData.staff,
                status: "คืนแล้ว",
            };
            localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify([fallbackLog, ...existingHistory]));
        }

        return updatedFields;
    },

    async deleteEquipment(id: string): Promise<void> {
        const added: EquipmentItem[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.ADDED) || "[]");
        localStorage.setItem(
            STORAGE_KEYS.ADDED,
            JSON.stringify(added.filter((item) => String(item.Lendid) !== String(id)))
        );

        if (!String(id).startsWith("NEW-") && !String(id).startsWith("IT")) {
            await axios.delete(`${API.returnURL.url}Lending/Delete?Lendid=${id}`, {
                headers: { "Content-Type": "application/json" },
            }).catch(() => {});
        }
    },

    getHistoryLogs(): HistoryLogItem[] {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY) || "[]");
        } catch {
            return [];
        }
    },

    async getAllHistory(): Promise<HistoryLogItem[]> {
        const formatDisplayDate = (dateVal: string | undefined) => {
            if (!dateVal || dateVal === "-" || dateVal === "คืนแล้ว") return "-";
            const str = String(dateVal).trim();
            return str.includes("T") ? str.split("T")[0] : str;
        };

        const localLogs = this.getHistoryLogs();

        const initialActive: HistoryLogItem[] = getBaseEquipments()
            .filter((item) => {
                const st = (item.Lendstatus || "").trim();
                return st === "ถูกยืม" || st === "ยืม" || st === "ถูกเบิก" || st === "เบิก";
            })
            .map((item, idx) => ({
                historyId: "INIT-" + (item.Lendid || idx),
                lendId: item.Lendid || "-",
                productName: item.Productname || "-",
                durableId: item.Durableid || "-",
                borrowerInfo: item.fullname_lend || "-",
                borrowDate: formatDisplayDate(item.startDate),
                dueDate: formatDisplayDate(item.OutDate),
                returnDate: "-",
                borrowStaff: "เจ้าหน้าที่ IT",
                returnStaff: "-",
                status: item.Lendstatus || "ถูกยืม",
            }));

        try {
            const res = await axios.get(
                `${API.returnURL.url}Lending?userID=${sessionStorage.getItem("sessID")}&str=${sessionStorage.getItem("sessStr")}`
            );
            const apiData: RawJsonItem[] = Array.isArray(res.data) ? res.data : [];
            const mappedApi: HistoryLogItem[] = apiData.map((item) => {
                const isReturned = item.Lendstatus === "คืน" || item.Lendstatus === "คืนแล้ว";
                const rawReturnDate = item.ReturnDate || item.returnDate || item.endDate || item.OutDate;

                return {
                    historyId: "API-" + item.Lendid,
                    lendId: String(item.Lendid || "-"),
                    productName: item.Productname || "-",
                    durableId: item.Durableid || "-",
                    borrowerInfo: item.fullname_lend || "-",
                    borrowDate: formatDisplayDate(item.startDate),
                    dueDate: formatDisplayDate(item.OutDate),
                    returnDate: isReturned ? formatDisplayDate(rawReturnDate) : "-",
                    borrowStaff: item.staff_lend || item.Lendstaff || "-",
                    returnStaff: item.staff_return || item.Returnstaff || "-",
                    status: item.Lendstatus || "จ่ายออก",
                };
            });
            return [...localLogs, ...mappedApi, ...initialActive];
        } catch {
            return [...localLogs, ...initialActive];
        }
    },
};