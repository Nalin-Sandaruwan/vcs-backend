/** OpenAPI request-body examples for Swagger UI (POST /products). */
export const CREATE_PRODUCT_SWAGGER_EXAMPLES = {
  full: {
    summary: 'Full payload with attributes',
    description:
      'All optional fields: categories + Manage Attributes (colours, singleSizes, sizeRanges, materials, fits)',
    value: {
      name: 'Classic Cotton T-Shirt',
      description: 'Soft breathable cotton tee',
      productMainCategoryId: 'MPC0001',
      productSubCategoryId: 'SPC0001',
      marketplaceMainCategoryId: 'MC001',
      marketplaceSubCategoryId: 'MSC003',
      attributes: {
        colours: [
          {
            preview: 'https://cdn.example.com/swatches/navy.png',
            name: 'Navy Blue',
            colourCode: '#1E3A5F',
          },
        ],
        sizes: {
          singleSizes: [{ size: 'S' }, { size: 'M' }, { size: 'L' }],
          sizeRanges: [
            { rangeName: 'Core sizes', sizes: ['S', 'M', 'L'] },
          ],
        },
        materials: [
          { materialName: '100% Cotton', description: 'Soft weave' },
        ],
        fits: [{ fitsName: 'Regular Fit', description: 'Standard cut' }],
      },
    },
  },
  withOptionalCategories: {
    summary: 'Partial categories',
    description:
      'Category ids are optional. Sub-only infers the parent main category.',
    value: {
      name: 'Classic Cotton T-Shirt',
      description: 'Soft breathable cotton tee',
      productMainCategoryId: 'MPC0001',
      marketplaceSubCategoryId: 'MSC003',
    },
  },
  minimal: {
    summary: 'Name only',
    description: 'Categories and attributes can be added later via PATCH',
    value: {
      name: 'Basic Product',
    },
  },
};

/** OpenAPI request-body examples for Swagger UI (PATCH /products/:productNumber). */
export const UPDATE_PRODUCT_SWAGGER_EXAMPLES = {
  patchAttributes: {
    summary: 'Update sizes only',
    description: 'sizeRanges must use values from singleSizes',
    value: {
      attributes: {
        sizes: {
          singleSizes: [{ size: 'M' }, { size: 'L' }],
          sizeRanges: [{ rangeName: 'Available', sizes: ['M', 'L'] }],
        },
      },
    },
  },
  clearCategories: {
    summary: 'Clear marketplace categories',
    value: {
      marketplaceMainCategoryId: null,
      marketplaceSubCategoryId: null,
    },
  },
};
