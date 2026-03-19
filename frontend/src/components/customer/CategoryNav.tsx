import React from 'react';
import { Category } from '../../types';

interface Props {
  categories: Category[];
  selectedCategory: number | null;
  onSelect: (id: number | null) => void;
}

const CategoryNav: React.FC<Props> = ({ categories, selectedCategory, onSelect }) => (
  <nav className="category-nav" data-testid="category-nav">
    <button className={selectedCategory === null ? 'active' : ''} onClick={() => onSelect(null)} data-testid="category-all">
      전체
    </button>
    {categories.map(cat => (
      <button
        key={cat.id}
        className={selectedCategory === cat.id ? 'active' : ''}
        onClick={() => onSelect(cat.id)}
        data-testid={`category-${cat.id}`}
      >
        {cat.name}
      </button>
    ))}
  </nav>
);

export default CategoryNav;
