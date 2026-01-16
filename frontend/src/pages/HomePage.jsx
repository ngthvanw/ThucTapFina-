import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

/* ===== ICON ===== */
const IconSchool = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
    strokeWidth={1.5} stroke="currentColor" className="w-12 h-12">
    <path strokeLinecap="round" strokeLinejoin="round"
      d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41
      60.46 60.46 0 00-.491-6.347m-15.482 0A50.57 50.57 0 001.601 9.334
      59.906 59.906 0 0112 3.493a59.906 59.906 0 0110.399 5.84
      c-.896.248-1.783.52-2.658.814" />
  </svg>
);

const IconNewspaper = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
    strokeWidth={1.5} stroke="currentColor" className="w-12 h-12">
    <path strokeLinecap="round" strokeLinejoin="round"
      d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5" />
  </svg>
);

const IconPeople = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
    strokeWidth={1.5} stroke="currentColor" className="w-12 h-12">
    <path strokeLinecap="round" strokeLinejoin="round"
      d="M18 18.72a9.094 9.094 0 00-12.124 0" />
  </svg>
);

const IconArrowRight = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
    strokeWidth={2} stroke="currentColor"
    className="w-5 h-5 ml-1 transition-transform duration-300 group-hover:translate-x-1">
    <path strokeLinecap="round" strokeLinejoin="round"
      d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
  </svg>
);

/* ===== COMPONENT HIỂN THỊ TIN MỚI ===== */
const LatestNews = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/news')
      .then(res => setNews(res.data.slice(0, 3))) // 🔥 3 tin mới nhất
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-center">Đang tải tin tức...</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {news.map(item => (
        <div
          key={item._id}
          className="bg-white rounded-2xl shadow-lg overflow-hidden
                     hover:shadow-2xl transition-all border border-gray-100 group"
        >
          {item.imageUrl && (
            <div className="h-56 overflow-hidden">
              <img
                src={`http://localhost:8080${item.imageUrl}`}
                alt={item.tieuDe}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          )}

          <div className="p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {item.tieuDe}
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              {item.noiDung?.slice(0, 120)}...
            </p>

            <Link
              to={`/NewsPage/${item.slug}`}
              className="inline-flex items-center text-blue-600 font-semibold"
            >
              Đọc thêm <IconArrowRight />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
};

/* ===== HOME PAGE ===== */
const HomePage = () => {
  return (
    <main className="bg-gray-50">

      {/* HERO */}
      <section className="relative h-[70vh] min-h-[600px] flex items-center justify-center text-white">
        <div className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/kcntt.jpg')" }} />
        <div className="absolute inset-0 bg-black/60" />

        <div className="relative z-10 text-center px-6">
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6">
            Kiến Tạo Tương Lai Số
          </h1>
          <p className="text-lg md:text-xl text-gray-200 max-w-3xl mx-auto">
            Nơi cung cấp nguồn nhân lực CNTT chất lượng cao.
          </p>
        </div>
      </section>

      {/* FEATURES */}
      <section className="-mt-20 pb-20 relative z-20">
        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <Feature icon={<IconSchool />} title="Chương Trình Đào Tạo"
            desc="Cập nhật theo xu hướng công nghệ mới." />
          <Feature icon={<IconNewspaper />} title="Tin Tức & Sự Kiện"
            desc="Luôn sôi động với nhiều hoạt động." />
          <Feature icon={<IconPeople />} title="Giảng Viên & Chuyên Gia"
            desc="Đội ngũ giàu kinh nghiệm, tận tâm." />
        </div>
      </section>

      {/* TIN TỨC MỚI NHẤT */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold">
              Tin Tức Mới Nhất
            </h2>
            <p className="text-gray-600 mt-4">
              Cập nhật thông tin mới nhất từ Khoa CNTT
            </p>
            <div className="w-24 h-1.5 bg-blue-600 mx-auto mt-6 rounded-full" />
          </div>

          <LatestNews />
        </div>
      </section>
    </main>
  );
};

const Feature = ({ icon, title, desc }) => (
  <div className="bg-white p-8 rounded-2xl shadow-xl text-center">
    <div className="text-blue-600 mb-5 flex justify-center">{icon}</div>
    <h3 className="text-2xl font-bold mb-3">{title}</h3>
    <p className="text-gray-600">{desc}</p>
  </div>
);

export default HomePage;
