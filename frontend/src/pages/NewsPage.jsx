import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import NewsCard from "../components/NewsCard";
import { useAuth } from "../contexts/AuthContext";

const categories = ["Tất cả", "HỌC THUẬT", "DOANH NGHIỆP", "HOẠT ĐỘNG"];

const NewsPage = () => {
  const { user } = useAuth();
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("/api/news")
      .then(res => setNews(res.data || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="bg-gray-50 py-20">
      <div className="container mx-auto px-6">

        {/* HEADER */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold">Tin Tức & Sự Kiện</h1>
          <p className="text-gray-600 mt-3">
            Cập nhật hoạt động mới nhất của Khoa CNTT
          </p>
        </div>

        {/* FILTER + ADMIN BUTTON */}
        <div className="flex justify-between items-center mb-10 flex-wrap gap-4">
          <div className="flex gap-3 flex-wrap">
            {categories.map(c => (
              <button
                key={c}
                className="px-4 py-2 border rounded-full text-sm hover:bg-blue-50"
              >
                {c}
              </button>
            ))}
          </div>

          {user?.role === "admin" && (
            <Link
              to="/admin/quan-ly-tin-tuc"
              className="px-5 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700"
            >
              Quản lý tin tức
            </Link>
          )}
        </div>

        {/* LIST */}
        {loading ? (
          <p className="text-center">Đang tải...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {news.map(item => (
              <NewsCard key={item._id} news={item} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default NewsPage;
