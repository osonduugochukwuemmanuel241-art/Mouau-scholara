# Security Specification & Payload-First TDD

## 1. Data Invariants
1. A `StudentProfile` at `/students/{studentId}` can only be read, created, updated, or deleted by the verified authenticated user whose `request.auth.uid == studentId` and `request.auth.token.email_verified == true`.
2. Student PII (`email`, `fullName`, `matricNumber`) is never readable by any other student (`allow get, list` restricted strictly to owner).
3. `uid`, `email`, and `createdAt` on a `StudentProfile` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. A `CourseEnrollment` under `/students/{studentId}/enrollments/{enrollmentId}` requires the parent `/students/{studentId}` profile to exist (`Master Gate`), must carry `studentId == request.auth.uid`, and cannot inject extra shadow fields.
5. A `StudentAssignment` under `/students/{studentId}/assignments/{assignmentId}` requires the parent `/students/{studentId}` profile to exist, strictly validates all string/list lengths, enforces status transitions (`pending` -> `solved` -> `submitted`), and locks updates once `status == 'submitted'`.
6. An `AssignmentFollowUp` under `/students/{studentId}/assignments/{assignmentId}/followUps/{messageId}` requires the parent assignment to exist and strictly matches `studentId == request.auth.uid`.

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Profile Read**: Read `/students/uid_1` with `auth = null`.
2. **Cross-Student PII Read**: Read `/students/uid_2` signed in as `uid_1`.
3. **Unverified Email Write**: Create `/students/uid_1` with `email_verified: false`.
4. **UID Spoofing on Profile Create**: Create `/students/uid_1` signed in as `uid_1` with payload `uid: "uid_2"`.
5. **Shadow Field Injection**: Create `/students/uid_1` with extra ghost field `isAdmin: true`.
6. **Client-Forged Timestamp**: Create `/students/uid_1` with `createdAt` set to a past ISO string instead of `request.time`.
7. **Immutable Email Mutation**: Update `/students/uid_1` attempting to change `email` or `uid`.
8. **ID Poisoning**: Create `/students/uid_1/assignments/<1500-char-id>` exceeding 128 chars or containing invalid characters (`../`).
9. **Orphaned Assignment Write**: Create an assignment under `/students/uid_1/assignments/a1` before `/students/uid_1` exists.
10. **Bounded List Overflow**: Create an assignment with `keyConcepts` array containing 25 items (> max 15).
11. **Terminal State Tampering**: Update an assignment whose existing `status == "submitted"` to change `question` or revert `status` to `"pending"`.
12. **Cross-Tenant List Scraping**: Query `list` on `/students` or `/students/uid_2/assignments` as `uid_1`.
