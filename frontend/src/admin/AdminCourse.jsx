import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function AdminCourses() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ LẤY TOKEN AN TOÀN
  const token = useMemo(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      return user?.accessToken || null;
    } catch {
      return null;
    }
  }, []);

  // ✅ Header chỉ tạo khi có token
  const authHeader = useMemo(() => {
    return token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : null;
  }, [token]);

  // ===== FORM LỚP HỌC PHẦN =====
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    phongHoc: "",
  });
  const [editingId, setEditingId] = useState(null);

  // ===== POPUP LỊCH HỌC =====
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [date, setDate] = useState("");
  const [startTiet, setStartTiet] = useState("");
  const [endTiet, setEndTiet] = useState("");

  // ✅ Nếu không có token thì đá về login luôn (tránh 403 + đỡ gọi API)
  useEffect(() => {
    if (!token) {
      alert("Bạn cần đăng nhập Admin để vào trang quản lý!");
      navigate("/login");
    }
  }, [token, navigate]);

  // ===== LOAD DANH SÁCH LỚP =====
  const loadCourses = async () => {
    if (!authHeader) return;

    try {
      setLoading(true);

      // (optional) debug nhanh 1 lần: xem token có thật không
      // console.log("Admin token:", token?.slice(0, 20) + "...");

      const res = await axios.get("/api/courses", authHeader);
      setCourses(res.data || []);
    } catch (err) {
      console.error("Lỗi load courses:", err);

      // ✅ Nếu bị 401/403 => thường là token sai/expired hoặc không phải admin
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        alert(
          status === 403
            ? "Bạn không có quyền Admin (403). Hãy đăng nhập đúng tài khoản admin."
            : "Phiên đăng nhập hết hạn (401). Vui lòng đăng nhập lại."
        );
        navigate("/login");
        return;
      }

      alert("Không thể tải danh sách lớp học phần!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authHeader]);

  // ===== FORM HANDLER =====
  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setFormData({ name: "", code: "", phongHoc: "" });
    setEditingId(null);
  };

  // ===== TẠO / SỬA LỚP =====
  const saveCourse = async () => {
    if (!authHeader) return;

    const { name, code } = formData;

    if (!name.trim() || !code.trim()) {
      alert("Vui lòng nhập đầy đủ Tên lớp và Mã lớp!");
      return;
    }

    const payload = {
      tenMonHoc: name,
      maLopHocPhan: code,
      phongHoc: formData.phongHoc,
      maLopChinh: "L01",
      startDate: "2025-01-01",
      endDate: "2025-12-31",
    };

    try {
      let res;

      if (editingId) {
        res = await axios.put(`/api/courses/${editingId}`, payload, authHeader);
        setCourses((prev) =>
          prev.map((c) => (c._id === editingId ? res.data : c))
        );
        alert("Cập nhật lớp học phần thành công!");
      } else {
        res = await axios.post("/api/courses", payload, authHeader);
        setCourses((prev) => [res.data, ...prev]);
        alert("Tạo lớp học phần thành công!");
      }

      resetForm();
    } catch (err) {
      console.error(err);
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        alert(
          status === 403
            ? "Bạn không có quyền Admin (403)."
            : "Phiên đăng nhập hết hạn (401)."
        );
        navigate("/login");
        return;
      }
      alert("Lỗi khi lưu lớp học phần!");
    }
  };

  // ===== XÓA LỚP =====
  const deleteCourse = async (id) => {
    if (!authHeader) return;

    if (!window.confirm("Bạn chắc chắn muốn xóa lớp học phần này?")) return;

    try {
      await axios.delete(`/api/courses/${id}`, authHeader);
      setCourses((prev) => prev.filter((c) => c._id !== id));
      alert("Xóa lớp học phần thành công!");
    } catch (err) {
      console.error(err);
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        alert(
          status === 403
            ? "Bạn không có quyền Admin (403)."
            : "Phiên đăng nhập hết hạn (401)."
        );
        navigate("/login");
        return;
      }
      alert("Lỗi khi xóa lớp học phần!");
    }
  };

  // ===== BẮT ĐẦU SỬA =====
  const startEdit = (course) => {
    setEditingId(course._id);
    setFormData({
      name: course.tenMonHoc || "",
      code: course.maLopHocPhan || "",
      phongHoc: course.phongHoc || "",
    });
  };

  // ===== TẠO LỊCH HỌC =====
  const createSchedule = async () => {
    if (!authHeader) return;

    if (!date || !startTiet || !endTiet) {
      alert("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    const s = parseInt(startTiet, 10);
    const e = parseInt(endTiet, 10);

    if (Number.isNaN(s) || Number.isNaN(e) || s <= 0 || e <= 0 || s >= e) {
      alert("Tiết học không hợp lệ!");
      return;
    }

    try {
      await axios.post(
        `/api/courses/${selectedCourse._id}/schedule`,
        {
          date,
          tietBatDau: s,
          tietKetThuc: e,
        },
        authHeader
      );

      alert("Tạo lịch học thành công!");
      closePopup();
      loadCourses();
    } catch (err) {
      console.error(err);
      const status = err?.response?.status;
      if (status === 401 || status === 403) {
        alert(
          status === 403
            ? "Bạn không có quyền Admin (403)."
            : "Phiên đăng nhập hết hạn (401)."
        );
        navigate("/login");
        return;
      }
      alert("Lỗi khi tạo lịch học!");
    }
  };

  const closePopup = () => {
    setShowScheduleForm(false);
    setDate("");
    setStartTiet("");
    setEndTiet("");
    setSelectedCourse(null);
  };

  // ===== RENDER =====
  return (
    <div className="p-5">
      <h1 className="text-2xl font-bold mb-4">Quản lý lớp học phần</h1>

      {/* FORM */}
      <div className="p-4 border rounded mb-5 bg-gray-50">
        <h2 className="font-bold mb-3">
          {editingId ? "Sửa lớp học phần" : "Tạo lớp học phần"}
        </h2>

        <div className="grid grid-cols-3 gap-3">
          <input
            className="border p-2 rounded"
            placeholder="Tên lớp"
            name="name"
            value={formData.name}
            onChange={handleFormChange}
          />
          <input
            className="border p-2 rounded"
            placeholder="Mã lớp"
            name="code"
            value={formData.code}
            onChange={handleFormChange}
          />
          <input
            className="border p-2 rounded"
            placeholder="Phòng học"
            name="phongHoc"
            value={formData.phongHoc}
            onChange={handleFormChange}
          />
        </div>

        <div className="mt-3 flex gap-2">
          <button
            className="px-4 py-2 bg-green-600 text-white rounded"
            onClick={saveCourse}
          >
            {editingId ? "Lưu thay đổi" : "Thêm lớp"}
          </button>

          {editingId && (
            <button
              className="px-4 py-2 bg-gray-500 text-white rounded"
              onClick={resetForm}
            >
              Hủy
            </button>
          )}
        </div>
      </div>

      {/* TABLE */}
      {loading ? (
        <p>Đang tải dữ liệu...</p>
      ) : (
        <table className="w-full border">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2">Tên lớp</th>
              <th className="border p-2">Mã lớp</th>
              <th className="border p-2">Phòng học</th>
              <th className="border p-2">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center p-3 text-gray-500">
                  Không có lớp học phần nào
                </td>
              </tr>
            ) : (
              courses.map((course) => (
                <tr key={course._id}>
                  <td className="border p-2">{course.tenMonHoc}</td>
                  <td className="border p-2">{course.maLopHocPhan}</td>
                  <td className="border p-2">{course.phongHoc}</td>
                  <td className="border p-2">
                    <div className="flex gap-2 justify-center">
                      <button
                        className="bg-yellow-500 text-white px-3 py-1 rounded"
                        onClick={() => startEdit(course)}
                      >
                        Sửa
                      </button>
                      <button
                        className="bg-red-600 text-white px-3 py-1 rounded"
                        onClick={() => deleteCourse(course._id)}
                      >
                        Xóa
                      </button>
                      <button
                        className="bg-blue-600 text-white px-3 py-1 rounded"
                        onClick={() => {
                          setSelectedCourse(course);
                          setShowScheduleForm(true);
                        }}
                      >
                        + Lịch
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {/* POPUP */}
      {showScheduleForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded w-full max-w-sm">
            <h2 className="font-bold mb-3">
              Tạo lịch cho: {selectedCourse?.tenMonHoc}
            </h2>

            <input
              type="date"
              className="border w-full p-2 rounded mb-2"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />

            <input
              type="number"
              placeholder="Tiết bắt đầu"
              className="border w-full p-2 rounded mb-2"
              value={startTiet}
              onChange={(e) => setStartTiet(e.target.value)}
            />

            <input
              type="number"
              placeholder="Tiết kết thúc"
              className="border w-full p-2 rounded"
              value={endTiet}
              onChange={(e) => setEndTiet(e.target.value)}
            />

            <div className="flex justify-end gap-2 mt-4">
              <button
                className="bg-gray-500 text-white px-4 py-2 rounded"
                onClick={closePopup}
              >
                Hủy
              </button>
              <button
                className="bg-green-600 text-white px-4 py-2 rounded"
                onClick={createSchedule}
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
