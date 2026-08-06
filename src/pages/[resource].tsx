import { useRouter } from 'next/router';
import PremiumResourcePage from '../components/PremiumResourcePage';
import { Field } from '../components/ResourcePage';

const resources: Record<string, { title: string; fields: Field[] }> = {
  products: {
    title: 'Products',
    fields: [
      { key: 'name', label: 'Product Name', required: true },
      { key: 'description', label: 'Description', required: true },
      { key: 'price', label: 'Price (₹)', type: 'number', required: true },
      { key: 'rating', label: 'Rating (1-5)', type: 'number' },
      { key: 'stock', label: 'Stock Quantity', type: 'number' },
      { key: 'image', label: 'Image URL', required: true },
      { key: 'categoryId', label: 'Category ID' },
      { key: 'brandId', label: 'Brand ID' },
      { key: 'sellerId', label: 'Seller ID' },
      { key: 'tagIds', label: 'Tag IDs (comma separated)' },
    ],
  },
  categories: {
    title: 'Categories',
    fields: [
      { key: 'name', label: 'Category Name', required: true },
      { key: 'description', label: 'Description' },
      { key: 'image', label: 'Image URL' },
    ],
  },
  brands: {
    title: 'Brands',
    fields: [
      { key: 'name', label: 'Brand Name', required: true },
      { key: 'description', label: 'Description' },
      { key: 'logo', label: 'Logo URL' },
    ],
  },
  sellers: {
    title: 'Sellers',
    fields: [
      { key: 'name', label: 'Seller Name', required: true },
      { key: 'city', label: 'City', required: true },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'phone', label: 'Phone' },
    ],
  },
  tags: {
    title: 'Tags',
    fields: [
      { key: 'name', label: 'Tag Name', required: true },
      { key: 'description', label: 'Description' },
    ],
  },
  users: {
    title: 'Customers',
    fields: [
      { key: 'name', label: 'Customer Name', required: true },
      { key: 'email', label: 'Email', type: 'email', required: true },
      { key: 'city', label: 'City' },
    ],
  },


  reports: {
    title: 'Reports',
    fields: [
      { key: 'title', label: 'Report Title', required: true },
      { key: 'type', label: 'Report Type' },
      { key: 'date', label: 'Generated Date' },
    ],
  },
  marketing: {
    title: 'Marketing Campaigns',
    fields: [
      { key: 'name', label: 'Campaign Name', required: true },
      { key: 'budget', label: 'Budget (₹)', type: 'number' },
      { key: 'status', label: 'Status' },
    ],
  },
  settings: {
    title: 'Settings',
    fields: [
      { key: 'key', label: 'Setting Key', required: true },
      { key: 'value', label: 'Setting Value', required: true },
    ],
  },

};

export default function Resource() {
  const router = useRouter();
  const resource = Array.isArray(router.query.resource)
    ? router.query.resource[0]
    : router.query.resource;

  const defaultConfig = {
    title: resource
      ? resource.charAt(0).toUpperCase() + resource.slice(1)
      : 'Resource',
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'description', label: 'Description' },
    ],
  };

  const config = resource ? resources[resource] || defaultConfig : undefined;

  return config && resource ? (
    <PremiumResourcePage resource={resource} {...config} />
  ) : null;
}
