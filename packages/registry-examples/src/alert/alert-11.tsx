import { Alert, AlertDescription, AlertTitle } from '@gentleduck/registry-ui/alert'
import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import { CircleAlertIcon, CircleCheckIcon, TriangleAlertIcon } from 'lucide-react'

export default function Alert11() {
  return (
    <DirectionProvider dir="rtl">
      <div className="grid w-full max-w-xl gap-4" lang="ar">
        <Alert variant="success">
          <CircleCheckIcon aria-hidden="true" />
          <AlertTitle>تم حفظ التغييرات بنجاح</AlertTitle>
          <AlertDescription>ستظهر التغييرات لفريقك خلال ثوانٍ.</AlertDescription>
        </Alert>
        <Alert variant="warning">
          <TriangleAlertIcon aria-hidden="true" />
          <AlertTitle>اقتربت مساحة التخزين من الامتلاء</AlertTitle>
        </Alert>
        <Alert variant="destructive">
          <CircleAlertIcon aria-hidden="true" />
          <AlertTitle>تعذّر إتمام عملية الدفع</AlertTitle>
          <AlertDescription>
            <p>يرجى مراجعة بيانات الفوترة ثم المحاولة مرة أخرى.</p>
            <ul className="mt-2 list-inside list-disc">
              <li>تحقق من بيانات البطاقة</li>
              <li>تأكد من توفر رصيد كافٍ</li>
              <li>تحقق من عنوان الفوترة</li>
            </ul>
          </AlertDescription>
        </Alert>
      </div>
    </DirectionProvider>
  )
}
