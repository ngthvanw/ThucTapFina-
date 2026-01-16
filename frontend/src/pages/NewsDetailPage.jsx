import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const NewsDetailPage = () => {
  const { slug } = useParams();
  const [news, setNews] = useState(null);
  const [error, setError] = useState(false);

  // 👇 state cho modal ảnh
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    if (!slug) return;

    axios
      .get(`/api/news/slug/${slug}`)
      .then(res => setNews(res.data))
      .catch(() => setError(true));
  }, [slug]);

  if (error) {
    return (
      <div className="text-center text-red-500 mt-20 text-xl">
        Không tìm thấy tin tức
      </div>
    );
  }

  if (!news) {
    return (
      <div className="text-center mt-20 text-lg">
        Đang tải...
      </div>
    );
  }

  return (
    <main className="bg-gray-50 py-20">
      <div className="max-w-5xl mx-auto px-6">

        {/* TIÊU ĐỀ */}
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
          {news.tieuDe}
        </h1>

        {/* THÔNG TIN */}
        <p className="text-gray-500 mb-8">
          {news.tacGia && <>Tác giả: {news.tacGia} • </>}
          {new Date(news.createdAt).toLocaleDateString("vi-VN")}
        </p>

        {/* ẢNH ĐẠI DIỆN */}
        {news.imageUrl && (
          <div
            className="overflow-hidden rounded-2xl mb-10 cursor-pointer"
            onClick={() =>
              setPreviewImage(`http://localhost:8080${news.imageUrl}`)
            }
          >
            <img
              src={`http://localhost:8080${news.imageUrl}`}
              alt={news.tieuDe}
              className="w-full object-cover hover:opacity-90 transition"
            />
          </div>
        )}

        {/* NỘI DUNG */}
        <div className="text-lg leading-relaxed text-gray-800 whitespace-pre-line mb-12">
          {news.noiDung}
        </div>

        {/* GALLERY ẢNH */}
        {news.images?.length > 0 && (
          <>
            <h2 className="text-2xl font-semibold mb-6">
              Hình ảnh liên quan
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {news.images.map((img, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-xl cursor-pointer"
                  onClick={() =>
                    setPreviewImage(`http://localhost:8080${img}`)
                  }
                >
                  <img
                    src={`http://localhost:8080${img}`}
                    alt={`Ảnh ${index + 1}`}
                    className="w-full h-48 object-cover hover:opacity-90 transition"
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ===== MODAL XEM ẢNH ===== */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            alt="Xem ảnh chi tiết"
            className="max-w-[90%] max-h-[90%] rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />

          {/* NÚT ĐÓNG */}
          <button
            className="absolute top-6 right-6 text-white text-3xl font-bold"
            onClick={() => setPreviewImage(null)}
          >
            ×
          </button>
        </div>
      )}
    </main>
  );
};

export default NewsDetailPage;
