# SPEC-001 บันทึกการอ่านหนังสือ (BookEverything)

เกณฑ์รับงานของสิ่งที่ใช้อยู่จริง เขียนย้อนหลัง 2026-12-31 จาก `PRODUCT.md` และการทดสอบที่มี ไม่ได้เพิ่มความต้องการใหม่

ข้อมูลอยู่ในเครื่องเดียว ไม่มีบัญชีและเซิร์ฟเวอร์

## เกณฑ์รับงาน (acceptance criteria)

| ข้อ | ต้องเป็นจริง | พิสูจน์ด้วย |
|---|---|---|
| AC-01 | เพิ่มหนังสือแล้วเปิดใหม่ยังอยู่ | `__tests__/storage.test.ts`: "adds a book with generated identity and persists it across reads" |
| AC-02 | ลบเฉพาะเล่มที่เลือก | `__tests__/storage.test.ts`: "deletes only the requested book from the persisted library" |
| AC-03 | บันทึกไม่สำเร็จแล้วของเดิมยังอยู่ | `__tests__/storage.test.ts`: "rejects a failed write and leaves the stored library intact" |
| AC-04 | ข้อมูลที่อ่านไม่ได้ไม่ถูกเขียนทับ | `lib/notes.test.ts`: "refuses to hand corrupt or partly unreadable data to a write" |
| AC-05 | กรองสถานะพร้อมค้นหาได้ | `__tests__/library.test.tsx`: "combines status filtering with title/author search and resets the filter" |
| AC-06 | ถึงหน้าสุดท้ายนับว่าจบ ถอยกลับมาอ่านต่อได้ | `lib/books.test.ts`: "completes at the last page and resumes reading when going back" |
| AC-07 | ไฟล์สำรองที่ส่งออกมีข้อมูลครบ | `lib/notes.test.ts`: "produces a versioned backup that round-trips the books" |

## นอกขอบเขต

การซิงก์ระหว่างเครื่อง
