# Thiết kế bảng bình luận chương trình

**Ngày:** 2026-07-26  
**Phạm vi:** `career-playbook-web`, Chương 02 · La bàn quyết định  
**Trạng thái:** Đã được người dùng phê duyệt để lập kế hoạch triển khai

## 1. Mục tiêu

Thêm bảng bình luận công khai cho từng chương trình trong 12 thẻ chọn của Chương 02. Mỗi thẻ có nút `MessageCircle` riêng; bấm nút mở bình luận đúng chương trình mà không thay đổi hành vi chọn dossier hiện có.

Hệ thống phải:

- Cho phép bất kỳ khách truy cập nào gửi bình luận mà không cần tài khoản.
- Cho phép tên hiển thị tùy chọn; tên trống được hiển thị là **“Ẩn danh”**.
- Công bố bình luận ngay sau khi server xác thực và lưu thành công.
- Hỗ trợ Markdown an toàn, gồm nội dung được sao chép từ chatbot; website không gọi AI API.
- Cho phép khách báo cáo nội dung.
- Cung cấp giao diện quản trị được bảo vệ để ẩn và khôi phục bình luận.
- Dùng Neon Postgres được kết nối với dự án Vercel.
- Giữ khả năng truy cập, responsive và không tạo page-level horizontal overflow.

## 2. Ngoài phạm vi phiên bản đầu

- Tài khoản công khai, avatar hoặc hồ sơ người dùng.
- Reply, thread, reaction hoặc voting.
- Người gửi tự sửa hoặc xóa bình luận.
- Tự động gọi mô hình AI để tạo, tóm tắt hoặc kiểm duyệt nội dung.
- Tự động ẩn bình luận chỉ vì nhận được report.
- CAPTCHA ở lần phát hành đầu tiên.
- Email hoặc push notification cho quản trị viên.
- Hard-delete bình luận trong giao diện quản trị.

Các giới hạn này giữ phiên bản đầu đủ nhỏ để triển khai, kiểm thử và vận hành an toàn.

## 3. Phương án được chọn

Dùng **custom flat comment board trên Neon** với Route Handlers của Next.js.

Phương án này được chọn thay cho Server Actions hoặc widget bên ngoài vì:

- Luồng tải, phân trang, gửi và report cần API độc lập với vòng render của trang dài hiện tại.
- UI cần giữ nguyên phong cách La Bàn 2027 và không yêu cầu tài khoản bên thứ ba.
- Neon, rate limiting và moderation cần quyền kiểm soát rõ ràng ở server.
- Các boundary API, service và repository giúp kiểm thử riêng từng lớp và tránh làm `DecisionStudio` phình lớn.

## 4. Trải nghiệm người dùng

### 4.1 Thẻ chương trình

Markup hiện tại dùng toàn bộ `.program-tab` làm một `<button>`. Không được đặt comment button bên trong button này.

Mỗi chương trình chuyển thành một container có hai sibling controls:

1. Nút tab chính chọn chương trình và cập nhật dossier/radar như hiện nay.
2. Nút `MessageCircle` ở góc trên bên phải mở bảng bình luận của chương trình đó.

Dạng khái niệm:

```text
┌──────────────────────────────┐
│ IT-E7                    ◯ 4 │
│ HUST · 75,2                  │
└──────────────────────────────┘
```

Nút bình luận có accessible name, ví dụ:

- `Mở bình luận về IT-E7` khi chưa biết số lượng.
- `Mở 4 bình luận về IT-E7` khi count đã tải.

Badge chỉ đếm bình luận có trạng thái `visible`. Nếu endpoint count lỗi, icon vẫn hoạt động nhưng không hiện count.

Màu HUST, NEU và FTU tiếp tục chỉ biểu thị nhận diện trường, không biểu thị thứ hạng.

### 4.2 Bảng bình luận

- Desktop: side panel kiểu editorial mở từ bên phải.
- Mobile: panel gần toàn màn hình, vừa viewport và không làm trang cuộn ngang.
- Header hiển thị mã, tên chương trình, số bình luận visible và nút đóng.
- Form gửi nằm trước danh sách.
- Danh sách là flat list, sắp xếp cũ nhất trước theo `(created_at, id)` tăng dần.
- Tải 20 bình luận mỗi trang bằng cursor; nút **“Xem thêm”** tải các bình luận mới hơn ở trang kế tiếp.
- Mỗi item hiển thị tên hoặc “Ẩn danh”, `<time datetime>`, Markdown đã sanitize và nút **“Báo cáo”**.
- Thời gian hiển thị theo locale `vi-VN`; timestamp ISO vẫn nằm trong thuộc tính `datetime`.

Markdown preview:

- Desktop: preview đặt cạnh hoặc ngay dưới editor tùy chiều rộng khả dụng.
- Mobile: hai chế độ **Soạn** và **Xem trước** để tránh layout chật.
- Preview dùng đúng renderer và sanitize policy của comment đã đăng.

### 4.3 Accessibility và motion

Panel hoạt động như modal dialog:

- Có `role="dialog"`, `aria-modal="true"` và heading được liên kết bằng `aria-labelledby`.
- Khi mở, focus chuyển vào heading hoặc control đầu tiên hợp lý.
- Focus bị giới hạn trong dialog.
- `Escape` và nút đóng đều đóng panel.
- Sau khi đóng, focus trở về đúng comment trigger đã mở panel.
- Cuộn nền bị khóa khi dialog mở.
- Mọi control có focus-visible rõ ràng và hit target phù hợp trên thiết bị cảm ứng.
- Animation dùng transform/opacity ngắn và bị tắt hoặc giảm khi `prefers-reduced-motion: reduce`.

Không thay đổi semantics của tablist dùng để chọn dossier.

## 5. Markdown và an toàn hiển thị

Dependencies dự kiến:

- `react-markdown`
- `remark-gfm`
- `rehype-sanitize`

Cho phép:

- Heading
- Emphasis, strong và strike-through
- Ordered/unordered list và task list
- Blockquote
- Inline code và fenced code block
- Link
- Table

Không cho phép:

- Raw HTML
- Script, iframe, form hoặc embedded content
- Protocol nguy hiểm như `javascript:` hoặc `data:`
- Style tùy ý
- Ảnh nhúng từ xa

Renderer không bật `rehype-raw`. Schema sanitize là allowlist riêng. Markdown image được thay bằng text/link không tự tải resource, tránh tracking pixel và layout ngoài kiểm soát.

External link mở tab mới với `rel="nofollow noreferrer noopener"`. URL transformation chỉ chấp nhận `http:`, `https:` và `mailto:`. URL tương đối không cần thiết trong nội dung công khai và bị loại trong phiên bản đầu.

Code block và table chỉ được overflow bên trong comment container. Page-level horizontal overflow là lỗi.

Server lưu Markdown gốc đã chuẩn hóa; server không nhận hoặc lưu HTML do client tạo. Mọi nơi hiển thị comment, gồm trang admin, đều dùng cùng renderer an toàn.

## 6. Validation và chống spam

### 6.1 Validation

- `programCode` phải khớp một entry trong `decisionPrograms` trên server.
- `displayName` sau trim tối đa 60 Unicode characters; chuỗi trống được lưu là `NULL`.
- `bodyMarkdown` sau chuẩn hóa line ending dài từ 3 đến 10.000 Unicode characters.
- Nội dung chỉ còn whitespace sau khi loại Markdown formatting cơ bản bị từ chối.
- JSON request body có giới hạn kích thước nhỏ phù hợp với giới hạn 10.000 ký tự.
- Form có honeypot; honeypot có giá trị sẽ bị từ chối mà không tiết lộ chi tiết cơ chế.
- Client gửi thời điểm bắt đầu form để chặn submission tức thời như một heuristic; đây không được xem là biện pháp bảo mật chính.

Client validation chỉ hỗ trợ UX. Route Handler luôn lặp lại toàn bộ validation.

`decisionPrograms` vẫn là source of truth cho danh sách chương trình. Database không hard-code enum 12 mã để tránh một source of truth thứ hai; chỉ server-side application có quyền ghi bảng comments.

### 6.2 Visitor key và quyền riêng tư

Server lấy địa chỉ client từ header đáng tin cậy trong môi trường Vercel, chuẩn hóa giá trị đầu tiên, rồi tạo HMAC-SHA256 bằng `COMMENTS_RATE_LIMIT_SECRET` và bucket ngày. IP thô không được ghi vào database hoặc log ứng dụng.

Daily rotation giảm khả năng liên kết hành vi dài hạn. Nếu không xác định được IP, server dùng fallback bucket bảo thủ thay vì bỏ qua rate limit.

### 6.3 Rate limit

Dùng bảng bucket trong Neon và atomic upsert:

- Comment: tối đa 3 lần trong 10 phút cho một visitor key.
- Report: tối đa 5 lần trong 10 phút cho một visitor key.
- Admin login: tối đa 5 lần trong 15 phút cho một visitor key.

Khi vượt giới hạn, API trả `429` với `Retry-After`. Client giữ nguyên draft và hiển thị thời điểm có thể thử lại.

Các bucket cũ hơn 48 giờ được dọn opportunistically với tần suất thấp trong request hoặc bằng một script maintenance; cleanup không nằm trên critical path của mọi request.

### 6.4 CSRF và request integrity

Các mutation kiểm tra:

- `Origin` phải khớp origin của ứng dụng.
- `Content-Type` phải là loại mong đợi.
- Payload không vượt giới hạn.
- Admin mutation cần session hợp lệ và `SameSite=Strict` cookie.

Không dựa vào client để xác nhận program code, status hoặc moderation quyền hạn.

## 7. Mô hình dữ liệu Neon

### 7.1 `program_comments`

| Cột | Kiểu/ý nghĩa |
| --- | --- |
| `id` | UUID primary key, tạo ở database |
| `program_code` | Text, indexed |
| `display_name` | Nullable varchar(60) |
| `body_markdown` | Text |
| `status` | `visible` hoặc `hidden` |
| `created_at` | Timestamptz, default `now()` |
| `hidden_at` | Nullable timestamptz |
| `hidden_reason` | Nullable text, giới hạn hợp lý ở application |

Index chính phục vụ `(program_code, status, created_at DESC, id DESC)` để phân trang ổn định.

### 7.2 `comment_reports`

| Cột | Kiểu/ý nghĩa |
| --- | --- |
| `id` | UUID primary key |
| `comment_id` | FK tới `program_comments`, không cascade hard-delete trong luồng bình thường |
| `reason` | `spam`, `harmful`, `personal_data` hoặc `other` |
| `detail` | Nullable text, tối đa 500 ký tự |
| `reporter_key_hash` | Daily privacy-preserving hash |
| `created_at` | Timestamptz |

Unique constraint trên `(comment_id, reporter_key_hash)` ngăn cùng visitor report lặp lại trong cùng ngày.

### 7.3 `comment_rate_limit_buckets`

| Cột | Kiểu/ý nghĩa |
| --- | --- |
| `visitor_key_hash` | HMAC hash |
| `action` | `comment`, `report` hoặc `admin_login` |
| `window_start` | Timestamptz đã làm tròn theo cửa sổ |
| `count` | Integer |

Primary key gồm `(visitor_key_hash, action, window_start)`. Increment phải dùng một atomic `INSERT ... ON CONFLICT ... DO UPDATE ... RETURNING` để concurrent requests không vượt giới hạn do race thông thường.

## 8. API contract

Tất cả public response chỉ trả field cần thiết; không trả visitor hash, report details hoặc hidden metadata.

### 8.1 Counts

```http
GET /api/comments/counts
```

Trả map count visible cho các mã chương trình. Client gọi một request thay vì 12 request riêng.

Ví dụ:

```json
{
  "counts": {
    "IT-E7": 4,
    "ET1": 0
  }
}
```

### 8.2 Danh sách

```http
GET /api/comments?program=IT-E7&cursor=<opaque>
```

- Chỉ trả comment `visible`.
- Mặc định 20 item.
- Cursor là opaque encoding của `(created_at, id)`; client không tự xây SQL pagination state.
- Trả `nextCursor: null` khi hết dữ liệu.

### 8.3 Tạo comment

```http
POST /api/comments
Content-Type: application/json
```

Payload:

```json
{
  "programCode": "IT-E7",
  "displayName": "Tên tùy chọn",
  "bodyMarkdown": "## Nội dung",
  "honeypot": "",
  "formStartedAt": 0
}
```

Luồng server:

1. Kiểm tra origin, content type và kích thước request.
2. Validate chương trình và field.
3. Chạy honeypot/timing heuristic.
4. Consume rate-limit bucket atomically.
5. Insert comment ở trạng thái `visible`.
6. Trả comment đã tạo và visible count mới.

Client chỉ thêm comment vào list sau response thành công; không optimistic-publish trước server confirmation.

### 8.4 Report

```http
POST /api/comments/:id/report
Content-Type: application/json
```

Payload gồm `reason`, `detail` tùy chọn và honeypot. Report không tự đổi status comment. Duplicate report trong cùng ngày trả kết quả idempotent, không tiết lộ thêm dữ liệu.

## 9. Quản trị

### 9.1 Authentication

Route:

```text
/admin/comments
```

Environment variables:

- `DATABASE_URL`
- `COMMENTS_RATE_LIMIT_SECRET`
- `COMMENTS_ADMIN_PASSWORD`
- `COMMENTS_ADMIN_SESSION_SECRET`

Admin password không xuất hiện trong client bundle, URL, Git hoặc logs. Login route so sánh secret bằng constant-time comparison sau khi đã xác nhận độ dài buffer. Password phải là một secret dài, ngẫu nhiên được cấu hình trong Vercel, không phải mật khẩu ngắn dùng lại ở nơi khác.

Sau login thành công, server phát session cookie có payload ký HMAC và expiry:

- `HttpOnly`
- `Secure` ở production
- `SameSite=Strict`
- `Path=/` để cookie được gửi cho cả trang `/admin/comments` và API `/api/admin/*`
- Thời hạn 8 giờ

Admin login cũng dùng rate limit. Logout xóa cookie.

### 9.2 Moderation UI

Admin có thể:

- Xem comment visible, hidden hoặc có report.
- Lọc theo program code và status.
- Xem tổng report và lý do.
- Xem Markdown an toàn cùng raw Markdown dưới dạng escaped plain text.
- Ẩn comment với lý do moderation ngắn.
- Khôi phục comment.

Không có hard-delete trong phiên bản đầu. Việc ẩn đặt `status=hidden`, `hidden_at` và `hidden_reason`; restore xóa hai metadata này và đặt lại `visible`.

Admin API:

```http
POST   /api/admin/session
DELETE /api/admin/session
GET    /api/admin/comments?status=reported&program=IT-E7&cursor=...
PATCH  /api/admin/comments/:id
```

`PATCH` chỉ nhận transition `hidden` hoặc `visible`. Server kiểm tra session và origin trước mutation.

## 10. Kiến trúc mã

Cấu trúc dự kiến:

```text
components/program-comments/
  comment-trigger.tsx
  comment-panel.tsx
  comment-form.tsx
  comment-list.tsx
  markdown-content.tsx

lib/comments/
  types.ts
  validation.ts
  repository.ts
  service.ts
  rate-limit.ts
  request-security.ts
  admin-auth.ts

app/api/comments/
  route.ts
  counts/route.ts
  [id]/report/route.ts

app/api/admin/
  session/route.ts
  comments/route.ts
  comments/[id]/route.ts

app/admin/comments/
  page.tsx
  moderation-client.tsx

db/migrations/
  001_program_comments.sql

scripts/
  migrate-comments.mjs
```

Ranh giới trách nhiệm:

- UI components chỉ quản lý rendering, focus và interaction.
- Route Handlers parse request và chuyển lỗi thành HTTP response.
- Service chứa business rules: validate, rate-limit, publish, report, moderation.
- Repository là lớp duy nhất thực hiện SQL.
- `markdown-content.tsx` là renderer dùng chung cho public preview, published comments và admin.
- `DecisionStudio` chỉ giữ `selectedCode` và `commentProgramCode`; không chứa SQL, Markdown hoặc moderation logic.

Dùng `@neondatabase/serverless` cho Neon. Migration chạy bằng explicit npm script và không tự tạo bảng trong production request.

## 11. Error handling

API dùng error shape ổn định:

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Vui lòng thử lại sau.",
    "field": null
  }
}
```

Các trường hợp chính:

- Database chưa cấu hình hoặc tạm lỗi: comments panel hiển thị trạng thái không khả dụng; dossier và toàn bộ phần còn lại vẫn hoạt động.
- Initial load lỗi: có nút thử lại.
- Submit lỗi: giữ nguyên display name và Markdown draft.
- Validation lỗi: liên kết message với field tương ứng.
- Rate limit: dùng `Retry-After` để hiển thị thời gian thử lại.
- Report thành công hoặc duplicate: hiển thị trạng thái đã nhận, tránh gửi tiếp.
- Một comment bị ẩn sau khi panel đã tải: biến mất ở refresh/fetch kế tiếp; API không bao giờ trả hidden comment.
- Markdown xấu không được làm crash danh sách; input đã bị giới hạn và renderer có fallback text.

Logs không chứa comment body, display name, IP thô, password hoặc session token.

## 12. Trạng thái client và caching

- Comment list và form là client-side state trong panel.
- Public comment endpoints trả dữ liệu động và không được static-cache như nội dung publication hiện tại.
- Counts có thể cache ngắn ở client trong phiên; sau publish/hide/restore, client cập nhật hoặc re-fetch count.
- Mở lại cùng chương trình có thể dùng dữ liệu đã tải trong phiên nhưng cần nút refresh hoặc background revalidation để nhận comment mới.
- Draft được giữ trong memory trong thời gian panel mở; không lưu public comment draft vào `localStorage` ở phiên bản đầu.

## 13. Migration và cấu hình Vercel

1. Provision Neon cho đúng Vercel project `la-ban-2027`.
2. Đặt `DATABASE_URL` riêng cho Preview và Production nếu môi trường cung cấp database/branch riêng.
3. Thêm ba comments secrets vào Vercel Environment Variables.
4. Chạy migration idempotent lên preview database trước.
5. Deploy preview, kiểm thử chức năng và moderation.
6. Chạy migration production ngay trước production deployment đã được xác nhận.
7. Không in hoặc đưa giá trị environment variables vào báo cáo, commit hay browser output.

Nếu Neon integration cung cấp tên biến khác, cấu hình `DATABASE_URL` làm canonical alias để code không phụ thuộc nhà cung cấp biến môi trường.

## 14. Kiểm thử

Dự án hiện chưa có unit-test runner. Triển khai feature này sẽ thêm Vitest cho pure/server logic và script `npm test`.

### 14.1 Unit tests

- Program code hợp lệ/không hợp lệ.
- Display name trim, anonymous fallback và giới hạn 60 ký tự.
- Markdown min/max và nội dung chỉ có formatting.
- Safe URL protocols; raw HTML và image không được render thành executable/embed content.
- Cursor encode/decode và ordering ổn định.
- Session signing, expiry và tamper rejection.
- Rate-limit bucket calculation và threshold.

### 14.2 Route/service tests

Dùng repository mock hoặc test double, không gọi production Neon:

- `GET` chỉ trả visible comments.
- Counts không tính hidden comments.
- `POST` từ chối invalid origin, payload, honeypot và rate limit.
- Publish thành công trả comment/count mới.
- Report duplicate là idempotent.
- Admin endpoints từ chối thiếu hoặc sai session.
- Hide/restore transition cập nhật public visibility.

### 14.3 Browser verification

- Mỗi thẻ trong 12 chương trình có comment trigger riêng.
- Nút tab và nút comment không bị nested interactive control.
- Mở đúng program, gửi Markdown, preview và render kết quả.
- Anonymous fallback hoạt động.
- Report flow hoạt động.
- Admin hide làm comment biến mất khỏi public list/count; restore đưa nó trở lại.
- Keyboard: tab order, focus trap, Escape, close và focus restore.
- Screen-reader snapshot có dialog name, form labels, error associations và button names.
- Desktop và viewport `390x844`.
- `document.documentElement.scrollWidth === window.innerWidth`; internal overflow trong code/table comment được phép.
- Console không có warning/error.

### 14.4 Delivery checks

Chạy từ `career-playbook-web/`:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Sau đó chạy production-browser flow của skill `career-playbook-web:verify` trên preview.

## 15. Triển khai và production gate

Quy trình:

1. Implement và kiểm thử local.
2. Chạy migration trên preview Neon database.
3. Deploy Vercel preview.
4. Browser-verify public comments, reporting và admin moderation.
5. Kiểm tra nested Git working tree và diff; không ghi đè các thay đổi không liên quan đang tồn tại.
6. Trình bày kết quả preview và yêu cầu xác nhận production riêng.
7. Chỉ sau xác nhận: migration production, pre-delivery checks, production deploy và runtime smoke verification.

Production deployment không được suy ra từ việc người dùng phê duyệt design spec này.

## 16. Tiêu chí chấp nhận

Feature hoàn thành khi:

- Cả 12 program cards có comment icon độc lập, accessible và responsive.
- Mỗi chương trình có flat comment list riêng trong Neon.
- Anonymous immediate publish hoạt động sau server validation.
- Markdown từ chatbot render hữu ích nhưng không cho raw HTML, executable URL hoặc remote image embedding.
- Rate limit, honeypot, payload validation và privacy-preserving visitor hash hoạt động ở server.
- Visitor có thể report; report không tự động ẩn comment.
- Admin đăng nhập bằng secret, xem report, ẩn và khôi phục comment.
- Public endpoints không trả hidden content hoặc moderation metadata.
- Lỗi comments không phá phần còn lại của Chương 02.
- Unit/API tests, lint, typecheck và build đều pass.
- Browser verification pass trên desktop và `390x844`, không có page-level overflow hoặc console errors.
- Preview được kiểm chứng trước mọi production deployment.
