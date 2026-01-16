import News from '../models/News.model.js';

/* GET ALL */
export const getAllNews = async (req, res) => {
  try {
    const news = await News.find().sort({ createdAt: -1 });
    res.json(news);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* GET DETAIL BY SLUG */
export const getNewsDetailBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    if (!slug) {
      return res.status(400).json({ message: 'Slug không hợp lệ' });
    }

    const news = await News.findOne({ slug });
    if (!news) {
      return res.status(404).json({ message: 'Không tìm thấy tin' });
    }

    res.json(news);
  } catch (err) {
    console.error('DETAIL ERROR:', err);
    res.status(500).json({ message: err.message });
  }
};

/* CREATE */
export const createNews = async (req, res) => {
  try {
    const { tieuDe, noiDung, tacGia } = req.body;

    if (!tieuDe || !noiDung) {
      return res.status(400).json({ message: 'Thiếu dữ liệu' });
    }

    const imageUrl = req.files?.image
      ? `/uploads/${req.files.image[0].filename}`
      : '';

    const images = req.files?.images
      ? req.files.images.map(f => `/uploads/${f.filename}`)
      : [];

    const baseSlug = tieuDe
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '');

    let slug = baseSlug;
    let count = 1;
    while (await News.findOne({ slug })) {
      slug = `${baseSlug}-${count++}`;
    }

    const news = await News.create({
      tieuDe,
      noiDung,
      tacGia,
      imageUrl,
      images,
      slug,
    });

    res.status(201).json(news);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* UPDATE */
export const updateNews = async (req, res) => {
  try {
    const payload = { ...req.body };

    if (req.files?.image) {
      payload.imageUrl = `/uploads/${req.files.image[0].filename}`;
    }

    if (req.files?.images) {
      payload.images = req.files.images.map(f => `/uploads/${f.filename}`);
    }

    const updated = await News.findByIdAndUpdate(
      req.params.id,
      payload,
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* DELETE */
export const deleteNews = async (req, res) => {
  try {
    await News.findByIdAndDelete(req.params.id);
    res.json({ message: 'Xóa thành công' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
  
};
