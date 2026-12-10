import { useState } from 'react'

function CategorySection({ title, type, categories, onAdd, onEdit, onDelete }) {
  return (
    <article className="panel category-management-section">
      <div className="panel-header">
        <div>
          <h2>{title}</h2>
          <p>{categories.length} kategori</p>
        </div>
        <button className="text-button" type="button" onClick={() => onAdd(type)}>
          + Kategori Ekle
        </button>
      </div>
      {categories.length === 0 ? (
        <p className="category-management-empty">Bu tür için henüz kategori eklenmemiş.</p>
      ) : (
        <ul className="managed-category-list">
          {categories.map((category) => (
            <li className="managed-category-item" key={category}>
              <span className={`managed-category-mark ${type}`} aria-hidden="true">
                {type === 'income' ? '+' : '−'}
              </span>
              <strong>{category}</strong>
              <div className="managed-category-actions">
                <button type="button" onClick={() => onEdit(type, category)} aria-label={`${category} kategorisini düzenle`} title="Düzenle">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m14 5 5 5M4 20l4.3-.9L19 8.4a2.1 2.1 0 0 0-3-3L5.3 16.1 4 20Z" />
                  </svg>
                </button>
                <button type="button" onClick={() => onDelete(type, category)} aria-label={`${category} kategorisini sil`} title="Sil">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3" />
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

function CategoriesPage({ categories, onSaveCategory, onDeleteCategory }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [type, setType] = useState('expense')
  const [name, setName] = useState('')
  const [editingCategory, setEditingCategory] = useState(null)
  const [error, setError] = useState('')

  const openNewCategory = (categoryType) => {
    setType(categoryType)
    setName('')
    setEditingCategory(null)
    setError('')
    setModalOpen(true)
  }

  const openEditCategory = (categoryType, categoryName) => {
    setType(categoryType)
    setName(categoryName)
    setEditingCategory(categoryName)
    setError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingCategory(null)
    setError('')
  }

  const saveCategory = (event) => {
    event.preventDefault()
    const trimmedName = name.trim()

    if (!trimmedName) {
      setError('Kategori adı gereklidir.')
      return
    }

    const duplicate = categories[type].some((category) => (
      category !== editingCategory &&
      category.toLocaleLowerCase('tr-TR') === trimmedName.toLocaleLowerCase('tr-TR')
    ))
    if (duplicate) {
      setError('Bu kategoride aynı isim zaten kullanılıyor.')
      return
    }

    onSaveCategory({ type, name: trimmedName, originalName: editingCategory })
    closeModal()
  }

  return (
    <section className="categories-page">
      <div className="categories-page-heading">
        <div>
          <p>İşlem sınıflandırması</p>
          <h2>Kategoriler</h2>
          <span>Gelir ve gider kategorilerinizi yönetin.</span>
        </div>
      </div>

      <div className="category-management-grid">
        <CategorySection
          title="Gelir Kategorileri"
          type="income"
          categories={categories.income}
          onAdd={openNewCategory}
          onEdit={openEditCategory}
          onDelete={onDeleteCategory}
        />
        <CategorySection
          title="Gider Kategorileri"
          type="expense"
          categories={categories.expense}
          onAdd={openNewCategory}
          onEdit={openEditCategory}
          onDelete={onDeleteCategory}
        />
      </div>

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeModal()
        }}>
          <section className="transaction-modal category-modal" role="dialog" aria-modal="true" aria-labelledby="category-modal-title">
            <div className="modal-header">
              <div>
                <p>{type === 'income' ? 'Gelir sınıflandırması' : 'Gider sınıflandırması'}</p>
                <h2 id="category-modal-title">{editingCategory ? 'Kategoriyi Düzenle' : 'Kategori Ekle'}</h2>
              </div>
              <button className="modal-close" type="button" onClick={closeModal} aria-label="Modalı kapat">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <form className="transaction-form" onSubmit={saveCategory} noValidate>
              {!editingCategory && (
                <div className="category-type-selector">
                  <button
                    className={type === 'income' ? 'selected income' : ''}
                    type="button"
                    onClick={() => {
                      setType('income')
                      setError('')
                    }}
                  >
                    Gelir
                  </button>
                  <button
                    className={type === 'expense' ? 'selected expense' : ''}
                    type="button"
                    onClick={() => {
                      setType('expense')
                      setError('')
                    }}
                  >
                    Gider
                  </button>
                </div>
              )}
              <div className="form-field">
                <label htmlFor="category-name">Kategori Adı</label>
                <input
                  id="category-name"
                  type="text"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    setError('')
                  }}
                  placeholder="Örn. Evcil Hayvan"
                  className={error ? 'input-error' : ''}
                  autoFocus
                />
                {error && <span className="field-error">{error}</span>}
              </div>
              <div className="modal-actions">
                <button className="cancel-button" type="button" onClick={closeModal}>İptal</button>
                <button className="save-button" type="submit">
                  {editingCategory ? 'Değişiklikleri Kaydet' : 'Kategori Ekle'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  )
}

export default CategoriesPage
