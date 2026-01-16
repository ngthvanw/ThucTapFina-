import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminNews() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    author: "",
  });

  const [coverImage, setCoverImage] = useState(null);    // ảnh đại diện
  const [detailImages, setDetailImages] = useState([]);  // ảnh chi tiết
  const [editingId, setEditingId] = useState(null);

  const loadNews = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/news");
      setNews(res.data || []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadNews();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const resetForm = () => {
    setFormData({ title: "", content: "", author: "" });
    setCoverImage(null);
    setDetailImages([]);
    setEditingId(null);
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setFormData({
      title: item.tieuDe,
      content: item.noiDung,
      author: item.tacGia || "",
    });
    setCoverImage(null);
    setDetailImages([]);
  };

  const saveNews = async () => {
    if (!formData.title || !formData.content) {
      alert("Vui lòng nhập Tiêu đề và Nội dung");
      return;
    }

    try {
      const data = new FormData();
      data.append("tieuDe", formData.title);
      data.append("noiDung", formData.content);
      data.append("tacGia", formData.author);

      if (coverImage) data.append("image", coverImage);
      detailImages.forEach((img) => data.append("images", img));

      const headers = {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      };

      let res;
      if (editingId) {
        res = await axios.put(`/api/news/${editingId}`, data, { headers });
        setNews((prev) =>
          prev.map((n) => (n._id === editingId ? res.data : n))
        );
        alert("Cập nhật tin tức thành công");
      } else {
        res = await axios.post("/api/news", data, { headers });
        setNews((prev) => [res.data, ...prev]);
        alert("Đăng tin thành công");
      }

      resetForm();
    } catch (err) {
      console.error(err);
      alert("Lỗi khi lưu tin tức");
    }
  };

  const deleteNews = async (id) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa tin này?")) return;

    try {
      await axios.delete(`/api/news/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setNews((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      alert("Lỗi khi xóa tin");
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Quản lý Tin Tức</h1>

      {/* FORM */}
      <div className="bg-gray-50 p-4 rounded border mb-6">
        <h2 className="font-semibold mb-3">
          {editingId ? "Sửa tin tức" : "Tạo tin mới"}
        </h2>

        <input
          className="border p-2 rounded w-full mb-2"
          placeholder="Tiêu đề"
          name="title"
          value={formData.title}
          onChange={handleChange}
        />

        <textarea
          className="border p-2 rounded w-full mb-2 h-32"
          placeholder="Nội dung"
          name="content"
          value={formData.content}
          onChange={handleChange}
        />

        <input
          className="border p-2 rounded w-full mb-3"
          placeholder="Tác giả"
          name="author"
          value={formData.author}
          onChange={handleChange}
        />

        {/* ẢNH ĐẠI DIỆN */}
        <label className="block font-medium">Ảnh đại diện</label>
        <label className="inline-block mt-1 px-4 py-2 bg-blue-600 text-white rounded cursor-pointer hover:bg-blue-700">
          Chọn ảnh đại diện
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setCoverImage(e.target.files[0])}
          />
        </label>
        {coverImage && (
          <p className="text-sm text-gray-600 mt-1">
            Đã chọn: {coverImage.name}
          </p>
        )}

        {/* ẢNH CHI TIẾT */}
        <label className="block font-medium mt-4">Ảnh chi tiết</label>
        <label className="inline-block mt-1 px-4 py-2 bg-indigo-600 text-white rounded cursor-pointer hover:bg-indigo-700">
          Chọn nhiều ảnh chi tiết
          <input
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => setDetailImages([...e.target.files])}
          />
        </label>
        {detailImages.length > 0 && (
          <p className="text-sm text-gray-600 mt-1">
            Đã chọn {detailImages.length} ảnh
          </p>
        )}

        <div className="mt-4 flex gap-2">
          <button
            onClick={saveNews}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            {editingId ? "Lưu thay đổi" : "Đăng tin"}
          </button>

          {editingId && (
            <button
              onClick={resetForm}
              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
            >
              Hủy
            </button>
          )}
        </div>
      </div>

      {/* DANH SÁCH */}
      {loading ? (
        <p>Đang tải dữ liệu…</p>
      ) : (
        <table className="w-full border">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2 text-left">Tiêu đề</th>
              <th className="border p-2 text-center w-40">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {news.map((n) => (
              <tr key={n._id} className="hover:bg-gray-50">
                <td className="border p-2">{n.tieuDe}</td>
                <td className="border p-2 text-center">
                  <button
                    onClick={() => startEdit(n)}
                    className="bg-yellow-500 text-white px-3 py-1 rounded mr-2"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => deleteNews(n._id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
