'use client';

import { ChevronDownIcon } from '@heroicons/react/20/solid';
import Link from 'next/link';
import { useId, useState } from 'react';

const variants = {
  sidebar: {
    list: 'space-y-1',
    row: 'flex items-center gap-1',
    link: 'flex-1 rounded-md px-3 py-2 text-base',
    linkBase: 'text-gray-700 hover:bg-gray-50 hover:text-indigo-600',
    linkSelected: 'bg-indigo-50 font-semibold text-indigo-700',
    toggle: 'rounded p-2 text-gray-400 hover:text-indigo-600',
    children: 'ml-3 border-l border-gray-200 pl-2',
  },
  accordion: {
    list: 'space-y-1',
    row: 'flex items-center gap-1',
    link: 'flex-1 rounded-md px-3 py-2 text-base',
    linkBase: 'text-gray-300 hover:bg-gray-700 hover:text-white',
    linkSelected: 'bg-gray-900 font-semibold text-white',
    toggle: 'rounded p-2 text-gray-400 hover:text-white',
    children: 'ml-3 border-l border-gray-700 pl-2',
  },
};

function CategoryBranch({ category, selectedCategoryId, onSelect, variant }) {
  const children = Array.isArray(category.children) ? category.children : [];
  const hasChildren = children.length > 0;
  const isSelected = String(selectedCategoryId) === String(category.id);
  const [isExpanded, setIsExpanded] = useState(false);
  const childrenId = useId();
  const classes = variants[variant] ?? variants.sidebar;

  return (
    <li>
      <div className={classes.row}>
        <Link
          href={`/products/${category.id}`}
          onClick={onSelect}
          aria-current={isSelected ? 'page' : undefined}
          className={`${classes.link} ${isSelected ? classes.linkSelected : classes.linkBase}`}
        >
          {category.name}
        </Link>
        {hasChildren && (
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls={isExpanded ? childrenId : undefined}
            aria-label={`${isExpanded ? 'Ocultar' : 'Mostrar'} subcategorías de ${category.name}`}
            onClick={() => setIsExpanded((current) => !current)}
            className={classes.toggle}
          >
            <ChevronDownIcon
              className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>
      {hasChildren && isExpanded && (
        <ul id={childrenId} className={classes.children}>
          {children.map((child) => (
            <CategoryBranch
              key={child.id}
              category={child}
              selectedCategoryId={selectedCategoryId}
              onSelect={onSelect}
              variant={variant}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function CategoryTree({
  categories = [],
  selectedCategoryId,
  onSelect,
  variant = 'sidebar',
}) {
  if (categories.length === 0) return null;

  const classes = variants[variant] ?? variants.sidebar;

  return (
    <ul className={classes.list}>
      {categories.map((category) => (
        <CategoryBranch
          key={category.id}
          category={category}
          selectedCategoryId={selectedCategoryId}
          onSelect={onSelect}
          variant={variant}
        />
      ))}
    </ul>
  );
}
