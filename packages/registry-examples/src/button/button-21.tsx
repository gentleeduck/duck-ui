import { Button } from '@gentleduck/registry-ui/button'
import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import { ChevronLeft, ChevronRight, Save, Trash2 } from 'lucide-react'

export default function Button21() {
  return (
    <DirectionProvider dir="rtl">
      <div className="flex flex-wrap items-center gap-4">
        <Button icon={<Save aria-hidden="true" />}>حفظ</Button>
        <Button icon={<ChevronLeft aria-hidden="true" className="rtl:rotate-180" />} variant="outline">
          السابق
        </Button>
        <Button secondIcon={<ChevronRight aria-hidden="true" className="rtl:rotate-180" />} variant="outline">
          التالي
        </Button>
        <Button variant="secondary">تسجيل الدخول</Button>
        <Button icon={<Trash2 aria-hidden="true" />} variant="destructive">
          حذف
        </Button>
      </div>
    </DirectionProvider>
  )
}
