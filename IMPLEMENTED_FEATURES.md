# Gym Track - Việc còn mở

Tài liệu này chỉ theo dõi các hạng mục chưa hoàn tất hoặc còn chờ quyết định/xác minh. Các checklist, kế hoạch và nhật ký triển khai đã hoàn tất đã được lược bỏ.


## New feature - Import/export và refresh dữ liệu

Kế hoạch đã được implement. Backup dùng JSON có version; import gộp theo ID, không ghi đè và không ghi dở nếu phát hiện lỗi/xung đột.

### FEAT-01 - Refresh dữ liệu khi tab được focus

- [x] Tải lại entries khi Home, Dashboard hoặc History được focus, kể cả khi quay lại tab sau khi sửa dữ liệu ở tab khác.
- [x] Hiển thị lỗi tải dữ liệu hiện rõ; không thay dữ liệu đang có bằng trạng thái rỗng khi tải lỗi.
- [x] Tránh cập nhật state sau khi màn hình mất focus hoặc unmount.
- **Nghiệm thu:** Thêm, đổi muscle, xóa entry hoặc xóa ngày; chuyển qua lại các tab phải hiển thị cùng dữ liệu mới nhất mà không cần thoát app.
- **Phụ thuộc:** Không.
- **Trạng thái:** Implement xong; lint, TypeScript và web/Android bundle đạt.

### FEAT-02 - Định nghĩa định dạng backup JSON

- [x] Dùng định dạng versioned JSON để hỗ trợ tương thích về sau:
  ```json
  {
    "format": "gym-track-backup",
    "version": 1,
    "exportedAt": "ISO-8601",
    "entries": [
      {
        "id": "string",
        "date": "YYYY-MM-DD",
        "muscleId": "arm",
        "reps": 30,
        "createdAt": "ISO-8601"
      }
    ]
  }
  ```
- [x] Bao gồm toàn bộ lịch sử hiện có, kể cả entry Triceps/Other cũ; không xuất thông tin cá nhân không cần thiết.
- **Nghiệm thu:** Cùng một định dạng được dùng khi export và import; version hoặc cấu trúc không hỗ trợ phải được báo rõ.
- **Phụ thuộc:** Không.
- **Trạng thái:** Implement xong; parser được kiểm tra với legacy entry và version không hỗ trợ.

### FEAT-03 - Export và chia sẻ backup từ History

- [x] Thêm thao tác export trong tab History để tạo file JSON và mở share sheet trên Android/iOS.
- [x] Bảo đảm file được tạo từ snapshot đầy đủ của storage; báo lỗi nếu tạo/chia sẻ file thất bại.
- [x] Xử lý riêng giới hạn của web; web tải file JSON xuống thay vì giả định hỗ trợ chia sẻ file cục bộ.
- **Nghiệm thu:** Người dùng có thể lưu hoặc gửi file backup sang điện thoại khác; file được import lại mà không chỉnh sửa thủ công.
- **Phụ thuộc:** FEAT-02; kiểm tra API tương thích Expo SDK hiện tại trước khi thêm package.
- **Trạng thái:** Implement xong; bundle đạt. Chưa xác minh thao tác share trên Android/iOS thật.

### FEAT-04 - Import backup an toàn trong History

- [x] Cho phép chọn file JSON và validate toàn bộ envelope/entry trước khi sửa storage.
- [x] Chỉ chấp nhận muscle ID đã biết (gồm legacy), ngày hợp lệ, ID không rỗng và reps nguyên dương trong giới hạn hiện tại 1-999.
- [x] Gộp theo ID để import cùng backup nhiều lần không tạo bản sao; nếu ID trùng nhưng nội dung khác, báo xung đột và không ghi đè.
- [x] Nếu file có lỗi hoặc xung đột, không ghi bất kỳ entry nào; hiển thị lỗi rõ ràng. Trước khi lưu, cho người dùng xem số entry sẽ thêm và yêu cầu xác nhận.
- [x] Sau import thành công, cập nhật History và các tab khác theo FEAT-01.
- **Nghiệm thu:** Import file hợp lệ bảo toàn lịch sử có sẵn; import lặp không nhân đôi; file sai/không tương thích/xung đột không làm thay đổi dữ liệu.
- **Phụ thuộc:** FEAT-01, FEAT-02; FEAT-03 để xác minh luồng chuyển file đầu-cuối.
- **Trạng thái:** Implement xong; lỗi, conflict, idempotency và atomic merge được kiểm tra.

### FEAT-05 - Kiểm thử import/export và chia sẻ

- [x] Kiểm thử parse/validate, dữ liệu legacy, file hỏng, reps ngoài giới hạn, ID trùng/xung đột và version không hỗ trợ.
- [x] Kiểm thử import lặp không nhân đôi; lỗi file/storage/conflict không ghi dữ liệu.
- [ ] Kiểm tra export/import và luồng share/chọn file trên Android/iOS thật.
- **Nghiệm thu:** Expo lint, TypeScript, web export và Android bundle đạt; native share/file picker cần kiểm tra trên thiết bị.
- **Phụ thuộc:** FEAT-01 đến FEAT-04.
- **Trạng thái:** Code validation đạt; chờ xác minh native trên thiết bị thật.

### Phạm vi không làm trong đợt này

- Không thêm tài khoản, server, cloud sync hoặc tự động đồng bộ.
- Không xóa hay ghi đè lịch sử hiện có khi import; chỉ gộp entry theo quy tắc FEAT-04.
- Không xử lý API/native theo trí nhớ; xác minh tài liệu Expo SDK đang dùng trước khi chọn thư viện.

### Kết quả kiểm tra

- `npx expo lint`
- `npx tsc --noEmit`
- `npx expo export --platform web`
- `npx expo export --platform android`
- Kiểm tra backup parser và merge: legacy entry, JSON lỗi, version không hỗ trợ, reps không hợp lệ, ngày sai, ID trùng/xung đột, import lặp và không ghi khi lỗi.

## P2 - Mở rộng sau khi MVP ổn định

### FUTURE-01 - Thống kê theo tuần

- **Phạm vi:** Tổng reps theo tuần, nhóm cơ và khoảng thời gian; thống nhất ngày bắt đầu tuần theo locale hoặc quy tắc cố định.
- **Nghiệm thu:** Tổng tính từ entry gốc; đổi tuần cập nhật đúng; empty state hoạt động; không cần mạng.
- **Phụ thuộc:** TEST-02 và quyết định quy tắc tuần.
- **Trạng thái:** Chưa triển khai.

### FUTURE-02 - Biểu đồ lịch sử nhóm cơ

- **Phạm vi:** Biểu đồ reps theo ngày cho từng nhóm cơ, có empty state và chọn nhóm cơ/khoảng ngày.
- **Nghiệm thu:** Số liệu khớp History; hoạt động offline; nhãn/trục đọc được trên màn hình nhỏ; kiểm tra tương thích Expo SDK trước khi chọn thư viện.
- **Phụ thuộc:** FUTURE-01 và lựa chọn thư viện.
- **Trạng thái:** Chưa triển khai.

## Tài liệu tham khảo

- [Home screen](src/app/index.tsx)
- [History screen](src/app/explore.tsx)
- [Backup JSON validation](src/data/gym-backup-format.ts)
- [Backup file platform handlers](src/data/backup-files.ts)
- [Storage và data model](src/data/gym-storage.ts)
- [SRS v2.0](document/Software_requirement_specific/Gym_Track_SRS_v2.0.md)
- [Design SRS v2.2](document/Software_requirement_specific/gym_track_detailed_design_srs.md)
