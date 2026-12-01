'use client'

import { Button } from '@gentleduck/registry-ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@gentleduck/registry-ui/dialog'
import { DirectionProvider } from '@gentleduck/registry-ui/direction'
import { Input } from '@gentleduck/registry-ui/input'
import { Label } from '@gentleduck/registry-ui/label'

export default function Dialog14() {
  return (
    <DirectionProvider dir="rtl">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">فتح النافذة</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md" closeText="إغلاق">
          <form className="grid gap-4" onSubmit={(event) => event.preventDefault()}>
            <DialogHeader>
              <DialogTitle>تعديل الملف الشخصي</DialogTitle>
              <DialogDescription>عدّل بيانات ملفك الشخصي هنا، ثم اضغط على حفظ عند الانتهاء.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-3">
                <Label htmlFor="dialog-14-name">الاسم</Label>
                <Input defaultValue="أحمد خالد" id="dialog-14-name" name="name" />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="dialog-14-username">اسم المستخدم</Label>
                <Input defaultValue="ahmad_khaled" id="dialog-14-username" name="username" />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">إلغاء</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button type="submit">حفظ التغييرات</Button>
              </DialogClose>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DirectionProvider>
  )
}
