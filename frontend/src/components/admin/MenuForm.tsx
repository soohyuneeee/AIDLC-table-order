import React, { useState } from 'react';
import api from '../../services/api';
import { Category, MenuItem } from '../../types';

interface Props {
  menuItem: MenuItem | null;
  categories: Category[];
  onSave: () => void;
  onCancel: () => void;
}

const MenuForm: React.FC<Props> = ({ menuItem, categories, onSave, onCancel }) => {
  const [name, setName] = useState(menuItem?.name || '');
  const [price, setPrice] = useState(menuItem?.price?.toString() || '');
  const [description, setDescription] = useState(menuItem?.description || '');
  const [categoryId, setCategoryId] = useState(menuItem?.category_id?.toString() || (categories[0]?.id?.toString() || ''));
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState(menuItem?.image_url || '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = '메뉴명을 입력하세요';
    if (!price || Number(price) < 0) errs.price = '올바른 가격을 입력하세요';
    if (!categoryId) errs.category = '카테고리를 선택하세요';
    if (imageFile && imageFile.size > 5 * 1024 * 1024) errs.image = '이미지는 5MB 이하여야 합니다';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      let imageUrl = menuItem?.image_url || null;
      if (imageFile) {
        const formData = new FormData();
        formData.append('file', imageFile);
        const uploadRes = await api.post('/upload/image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        imageUrl = uploadRes.data.image_url;
      }
      const payload = {
        name, price: Number(price), description: description || null,
        category_id: Number(categoryId), image_url: imageUrl,
      };
      if (menuItem) {
        await api.put(`/menus/${menuItem.id}`, payload);
      } else {
        await api.post('/menus', payload);
      }
      onSave();
    } catch (err: any) {
      alert(err.response?.data?.detail || '저장에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="confirm-overlay" data-testid="menu-form">
      <div className="order-detail-panel">
        <h2>{menuItem ? '메뉴 수정' : '메뉴 추가'}</h2>
        <form onSubmit={handleSubmit}>
          <label>메뉴명 <input type="text" value={name} onChange={e => setName(e.target.value)} maxLength={100} data-testid="menu-form-name" /></label>
          {errors.name && <p className="error-text">{errors.name}</p>}
          <label>가격 <input type="number" value={price} onChange={e => setPrice(e.target.value)} min={0} data-testid="menu-form-price" /></label>
          {errors.price && <p className="error-text">{errors.price}</p>}
          <label>설명 <textarea value={description} onChange={e => setDescription(e.target.value)} data-testid="menu-form-description" /></label>
          <label>카테고리
            <select value={categoryId} onChange={e => setCategoryId(e.target.value)} data-testid="menu-form-category">
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          {errors.category && <p className="error-text">{errors.category}</p>}
          <label>이미지 <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={handleImageChange} data-testid="menu-form-image" /></label>
          {errors.image && <p className="error-text">{errors.image}</p>}
          {imagePreview && <img src={imagePreview} alt="미리보기" className="image-preview" />}
          <div className="confirm-actions">
            <button type="button" className="btn-cancel" onClick={onCancel} data-testid="menu-form-cancel">취소</button>
            <button type="submit" className="btn-confirm" disabled={isSubmitting} data-testid="menu-form-submit">
              {isSubmitting ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MenuForm;
