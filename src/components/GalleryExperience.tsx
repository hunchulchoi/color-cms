'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import type { Gallery, GalleryCategory } from '@/payload-types'
import { mediaObject, mediaSrc } from '@/lib/media'
export function GalleryExperience({
  galleries,
  categories,
  showFilters = true,
  emptyText = '이 카테고리의 장면을 준비하고 있어요.',
}: {
  galleries: Gallery[]
  categories: GalleryCategory[]
  showFilters?: boolean
  emptyText?: string
}) {
  const [category, setCategory] = useState<number | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const items = galleries
    .filter(
      (gallery) =>
        !category ||
        (typeof gallery.category === 'object'
          ? gallery.category?.id
          : gallery.category) === category,
    )
    .flatMap((gallery) =>
      gallery.images.flatMap((item, index) => {
        const media = mediaObject(item.image)
        return media
          ? [
              {
                key: `${gallery.id}-${index}`,
                title: gallery.title,
                caption: item.caption || gallery.caption,
                media,
                category:
                  typeof gallery.category === 'object'
                    ? gallery.category?.title || ''
                    : '',
              },
            ]
          : []
      }),
    )
  const item = selected !== null ? items[selected] : null
  useEffect(() => {
    if (selected !== null) dialog.current?.showModal()
    else dialog.current?.close()
  }, [selected])
  const move = (direction: number) => {
    if (selected !== null)
      setSelected((selected + direction + items.length) % items.length)
  }
  const touchStart = useRef<number | null>(null)
  return (
    <>
      {showFilters && (
        <div
          className="gallery-filter"
          role="group"
          aria-label="갤러리 카테고리"
        >
          <button
            aria-pressed={category === null}
            onClick={() => setCategory(null)}
          >
            전체 <span>{galleries.length}</span>
          </button>
          {categories.map((item) => (
            <button
              key={item.id}
              aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              {item.title}
            </button>
          ))}
          <span className="gallery-count">{items.length}개의 장면</span>
        </div>
      )}
      <div className="gallery-grid">
        {items.map((item, index) => (
          <button
            className="gallery-card"
            key={item.key}
            onClick={() => setSelected(index)}
            aria-label={`${item.title} 이미지 확대`}
          >
            <div className="gallery-image">
              <Image
                src={mediaSrc(item.media)}
                alt={item.media.alt}
                width={item.media.width || 600}
                height={item.media.height || 800}
                sizes="(max-width: 640px) 90vw, (max-width: 900px) 45vw, 30vw"
              />
              <span className="gallery-expand" aria-hidden="true">
                ↗
              </span>
            </div>
            <span className="gallery-card-category">{item.category}</span>
            <h2>{item.title}</h2>
            <p>{item.caption}</p>
          </button>
        ))}
      </div>
      {items.length === 0 && (
        <div className="empty-state">
          <p>{emptyText}</p>
        </div>
      )}
      <dialog
        className="gallery-dialog"
        ref={dialog}
        onCancel={() => setSelected(null)}
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setSelected(null)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') move(1)
          if (event.key === 'ArrowLeft') move(-1)
        }}
        aria-label={item ? `${item.title} 확대 이미지` : '확대 이미지'}
      >
        <button
          className="modal-close"
          autoFocus
          onClick={() => setSelected(null)}
          aria-label="확대 이미지 닫기"
        >
          <X />
        </button>
        {item && (
          <div
            className="gallery-modal-inner"
            onTouchStart={(event) => {
              touchStart.current = event.changedTouches[0]?.clientX ?? null
            }}
            onTouchEnd={(event) => {
              const end = event.changedTouches[0]?.clientX
              if (
                touchStart.current !== null &&
                end !== undefined &&
                Math.abs(end - touchStart.current) > 50
              )
                move(end < touchStart.current ? 1 : -1)
              touchStart.current = null
            }}
          >
            <Image
              src={mediaSrc(item.media)}
              alt={item.media.alt}
              width={item.media.width || 600}
              height={item.media.height || 800}
              unoptimized
            />
            <div className="modal-caption">
              <div>
                <h2>{item.title}</h2>
                <p>{item.caption}</p>
              </div>
              <span>
                {(selected || 0) + 1} / {items.length}
              </span>
            </div>
            <div className="modal-navigation">
              <button onClick={() => move(-1)} aria-label="이전 이미지">
                <ArrowLeft />
              </button>
              <button onClick={() => move(1)} aria-label="다음 이미지">
                <ArrowRight />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
