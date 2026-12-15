let storeProducts = [];
let activeModalPlant = null;

function enrichPlant(p) {
  const catalog = typeof SHUBHS_PLANTS !== 'undefined' ? SHUBHS_PLANTS : [];
  const match = catalog.find(
    c => c.product_name.toLowerCase() === String(p.product_name || '').toLowerCase()
  );
  if (!match) return p;
  return {
    ...match,
    ...p,
    image_url: p.image_url || match.image_url,
    botanical_name: p.botanical_name || match.botanical_name,
    light: p.light || p.sunlight || match.light,
    water: p.water || p.watering || match.water,
    care_level: p.care_level || p.difficulty || match.care_level,
    soil: p.soil || match.soil,
    humidity: p.humidity || match.humidity,
    common_mistakes: p.common_mistakes || match.common_mistakes,
    seasonal_tips: p.seasonal_tips || match.seasonal_tips,
    gift_collections: p.gift_collections || match.gift_collections,
    space_categories: p.space_categories || match.space_categories
  };
}

function isPlantProduct(p) {
  const name = String(p.product_name || '').toLowerCase();
  const cat = String(p.category_name || '').toLowerCase();
  return !name.includes('planter') && !name.includes('care kit') && !cat.includes('planter') && !cat.includes('care & gifts');
}

function productCard(p, index = 0) {
  const image = plantImage(p);
  const latin = p.botanical_name ? `<div class="botanical-latin">${safe(p.botanical_name)}</div>` : '';
  const carePills = (p.light || p.water || p.care_level)
    ? `<div class="plant-care-pills">
        ${p.light ? `<span class="care-pill">☀ ${safe(p.light)}</span>` : ''}
        ${p.water ? `<span class="care-pill">💧 ${safe(p.water)}</span>` : ''}
      </div>`
    : '';
  return `<article class="product-card" style="--card-delay:${Math.min(index * 60, 420)}ms">
    <div class="product-image-wrap" onclick="openPlantModal(${Number(p.product_id)})" role="button" tabindex="0" aria-label="View details for ${safe(p.product_name)}">
      <img loading="lazy" src="${safe(image)}" alt="${safe(p.product_name)}" onerror="this.onerror=null;this.src='${PLANT_IMAGES[index % PLANT_IMAGES.length]}'">
      <span class="product-tag">${safe(p.category_name || 'Living Plant')}</span>
      <span class="image-quicklook">Botanical notes <span>↗</span></span>
    </div>
    <div class="product-info">
      <div class="product-category">${safe(p.category_name || 'Living Plant')}</div>
      <h3>${safe(p.product_name)}</h3>
      ${latin}
      <p class="product-description">${safe(p.description || 'A thoughtfully grown living plant for calm, sunlit spaces.')}</p>
      ${carePills}
      <div class="product-meta">
        <span class="price">${money(p.price)}</span>
        <span class="stock">${Number(p.stock) > 0 ? `${p.stock} available` : 'Sold out'}</span>
      </div>
      <button class="primary-btn add-button" ${Number(p.stock) <= 0 ? 'disabled' : ''} onclick="handleAddClick(this, ${Number(p.product_id)})">
        <span>Add to basket</span><span>＋</span>
      </button>
    </div>
  </article>`;
}

function handleAddClick(btn, id) {
  const product = storeProducts.find(p => Number(p.product_id) === Number(id));
  if (!product) return;
  addToCart(product);
  if (btn) {
    btn.classList.add('added');
    btn.innerHTML = '<span>Added to basket</span><span>✓</span>';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.innerHTML = '<span>Add to basket</span><span>＋</span>';
    }, 1100);
  }
}

function addToCartById(id) {
  const product = storeProducts.find(p => Number(p.product_id) === Number(id));
  if (product) addToCart(product);
}

function ensurePlantModal() {
  if (document.getElementById('plantModalBackdrop')) return;
  const backdrop = document.createElement('div');
  backdrop.id = 'plantModalBackdrop';
  backdrop.className = 'plant-modal-backdrop';
  backdrop.innerHTML = `<div class="plant-modal" role="dialog" aria-modal="true" aria-labelledby="modalPlantName">
    <button class="modal-close" type="button" aria-label="Close" onclick="closePlantModal()">✕</button>
    <div class="plant-modal-img"><img id="modalPlantImg" src="" alt=""></div>
    <div class="plant-modal-body">
      <div>
        <div class="eyebrow" id="modalPlantCategory"></div>
        <h2 id="modalPlantName" style="font:600 34px/1.05 var(--serif);color:var(--forest);margin:8px 0 4px"></h2>
        <div id="modalPlantLatin" class="botanical-latin" style="font-size:15px"></div>
        <p id="modalPlantDesc" style="color:var(--muted);font-size:13.5px;line-height:1.6;margin:12px 0 0"></p>
        <div class="modal-care-grid">
          <div class="modal-care-item"><span>Sunlight</span><strong id="modalPlantLight"></strong></div>
          <div class="modal-care-item"><span>Watering</span><strong id="modalPlantWater"></strong></div>
          <div class="modal-care-item"><span>Care Level</span><strong id="modalPlantCare"></strong></div>
        </div>
        <div id="modalExtraCare" style="font-size:12.5px;color:var(--muted);line-height:1.55;margin-top:10px"></div>
      </div>
      <div>
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px">
          <span id="modalPlantPrice" class="price" style="font-size:26px"></span>
          <span id="modalPlantStock" class="stock"></span>
        </div>
        <button id="modalAddBtn" class="primary-btn" style="width:100%" type="button">Add to basket <span>＋</span></button>
      </div>
    </div>
  </div>`;
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closePlantModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePlantModal(); });
  document.body.appendChild(backdrop);
}

function openPlantModal(id) {
  const p = storeProducts.find(x => Number(x.product_id) === Number(id));
  if (!p) return;
  activeModalPlant = p;
  ensurePlantModal();
  document.getElementById('modalPlantImg').src = plantImage(p);
  document.getElementById('modalPlantImg').alt = p.product_name;
  document.getElementById('modalPlantCategory').textContent = p.category_name || 'Living Plant';
  document.getElementById('modalPlantName').textContent = p.product_name;
  document.getElementById('modalPlantLatin').textContent = p.botanical_name || '';
  document.getElementById('modalPlantDesc').textContent = p.description || '';
  document.getElementById('modalPlantLight').textContent = p.light || p.sunlight || 'Bright indirect';
  document.getElementById('modalPlantWater').textContent = p.water || p.watering || 'Weekly';
  document.getElementById('modalPlantCare').textContent = p.care_level || p.difficulty || 'Easy';
  const extra = document.getElementById('modalExtraCare');
  if (extra) {
    extra.innerHTML = [
      p.soil ? `<div><strong>Soil:</strong> ${safe(p.soil)}</div>` : '',
      p.humidity ? `<div><strong>Humidity:</strong> ${safe(p.humidity)}</div>` : '',
      p.common_mistakes ? `<div><strong>Avoid:</strong> ${safe(p.common_mistakes)}</div>` : '',
      p.seasonal_tips ? `<div><strong>Seasonal tip:</strong> ${safe(p.seasonal_tips)}</div>` : ''
    ].join('');
  }
  document.getElementById('modalPlantPrice').textContent = money(p.price);
  document.getElementById('modalPlantStock').textContent = Number(p.stock) > 0 ? `${p.stock} in nursery` : 'Sold out';
  const btn = document.getElementById('modalAddBtn');
  btn.disabled = Number(p.stock) <= 0;
  btn.onclick = () => {
    if (activeModalPlant) addToCart(activeModalPlant);
    closePlantModal();
  };
  document.getElementById('plantModalBackdrop').classList.add('open');
}

function closePlantModal() {
  document.getElementById('plantModalBackdrop')?.classList.remove('open');
}

async function loadProducts() {
  const grid = document.getElementById('productGrid') || document.getElementById('allProducts');
  if (!grid) return;
  grid.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
  try {
    const apiProducts = await api('/products');
    const filtered = Array.isArray(apiProducts) ? apiProducts.filter(isPlantProduct).map(enrichPlant) : [];
    storeProducts = filtered.length ? filtered : (typeof SHUBHS_PLANTS !== 'undefined' ? [...SHUBHS_PLANTS] : []);
  } catch {
    storeProducts = typeof SHUBHS_PLANTS !== 'undefined' ? [...SHUBHS_PLANTS] : [];
  }
  const params = new URLSearchParams(location.search);
  const chosen = params.get('category');
  const qParam = params.get('q');
  if (qParam) {
    ['searchInput', 'productSearch'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = qParam;
    });
  }
  if (chosen || qParam) {
    if (chosen) {
      ['productCategory', 'categoryFilter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = chosen;
      });
      setActiveCategoryPill(chosen);
    }
    searchProducts();
  } else {
    renderStoreProducts();
  }
}

function setActiveCategoryPill(category) {
  document.querySelectorAll('.cat-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === category);
  });
}

function renderStoreProducts(list = storeProducts) {
  const homeGrid = document.getElementById('productGrid');
  const allGrid = document.getElementById('allProducts');
  if (homeGrid) {
    homeGrid.innerHTML = list.slice(0, 8).map(productCard).join('') || '<p class="muted">No plants found in this category yet.</p>';
  }
  if (allGrid) {
    allGrid.innerHTML = list.map(productCard).join('') || '<p class="muted">No plants matched your search. Try another botanical name or category.</p>';
  }
}

function searchProducts(scrollToResults = false) {
  const q = (document.getElementById('searchInput')?.value || document.getElementById('productSearch')?.value || '').toLowerCase().trim();
  const cat = document.getElementById('productCategory')?.value || document.getElementById('categoryFilter')?.value || 'all';
  setActiveCategoryPill(cat);
  renderStoreProducts(
    storeProducts.filter(p =>
      (`${p.product_name || ''} ${p.botanical_name || ''} ${p.description || ''} ${p.category_name || ''}`).toLowerCase().includes(q) &&
      (cat === 'all' || p.category_name === cat)
    )
  );
  if (scrollToResults) {
    (document.getElementById('featured') || document.getElementById('allProducts'))?.scrollIntoView({ behavior: 'smooth' });
  }
}

function filterCategory(category) {
  const select = document.getElementById('productCategory') || document.getElementById('categoryFilter');
  if (select) select.value = category;
  setActiveCategoryPill(category);
  searchProducts();
  (document.getElementById('featured') || document.getElementById('allProducts'))?.scrollIntoView({ behavior: 'smooth' });
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('productGrid') || document.getElementById('allProducts')) {
    loadProducts();
  }
  ['searchInput', 'productSearch'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      const otherId = id === 'searchInput' ? 'productSearch' : 'searchInput';
      const other = document.getElementById(otherId);
      if (other) other.value = el.value;
      searchProducts(false);
    });
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        searchProducts(true);
      }
    });
  });
  ['categoryFilter', 'productCategory'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', () => {
      const val = document.getElementById(id).value;
      const otherId = id === 'categoryFilter' ? 'productCategory' : 'categoryFilter';
      const other = document.getElementById(otherId);
      if (other) other.value = val;
      setActiveCategoryPill(val);
      searchProducts();
    });
  });
  document.querySelectorAll('.cat-pill').forEach(btn => {
    btn.addEventListener('click', () => filterCategory(btn.dataset.cat));
  });
});
