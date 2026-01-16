import React from "react";
import { Link } from "react-router-dom";

const NewsCard = ({ news }) => {
  return (
    <div className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden">
      {news.imageUrl && (
        <img
          src={`http://localhost:8080${news.imageUrl}`}
          alt={news.tieuDe}
          className="h-52 w-full object-cover"
        />
      )}

      <div className="p-5">
        <h3 className="text-lg font-bold mb-2">{news.tieuDe}</h3>
        <p className="text-sm text-gray-600 mb-3">
          {news.noiDung?.slice(0, 100)}...
        </p>

        <Link
          to={`/NewsPage/${news.slug}`}
          className="text-blue-600 font-semibold"
        >
          Đọc thêm →
        </Link>
      </div>
    </div>
  );
};

export default NewsCard;
