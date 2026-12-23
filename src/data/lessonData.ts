// =====================================================================
// GÓI NỘI DUNG SONG NGỮ – TOÁN 10 (KNTT) – CHUYÊN ĐỀ 2 – BÀI 4: NHỊ THỨC NEWTON
// Chuyên đề học tập Toán 10 · SGK trang 32–37 (số trang in ở chân trang)
// Mọi chuỗi có dạng { vi, en }. Công thức LaTeX trong $...$ (nội tuyến) hoặc $$...$$ (khối).
// Dùng String.raw nên chỉ cần MỘT dấu gạch chéo ngược: \dfrac, \binom, \cdots ...
// Không dùng ký hiệu đô-la liền sau bằng dấu ngoặc nhọn mở trong chuỗi. Xuống dòng thật = tách bước / dòng.
// Tổ hợp viết bằng C_n^k (đúng như sách), ví dụ C_{10}^{4}.
// Phiên âm IPA trong GLOSSARY KHÔNG dùng ký tự tổ hợp (combining) để không lỗi font trên điện thoại.
// Bài này không có hệ phương trình nên không cần các hàm dựng hệ.
// =====================================================================

export type Bi = { vi: string; en: string };
const r = String.raw;
const T = (vi: string, en: string): Bi => ({ vi, en });

export type Level = 'basic' | 'standard' | 'advanced'; // Cơ bản / Chuẩn / Nâng cao
export type Curve = { expr: string; from: number; to: number; openFrom?: boolean; openTo?: boolean };
export type Plot = { title: Bi; xRange: [number, number]; yRange: [number, number]; curves: Curve[] };

// ---------------------------------------------------------------------
// 0. THÔNG TIN BÀI HỌC
// ---------------------------------------------------------------------
export const LESSON_META = {
  id: 'toan10-cd2-bai4-nhi-thuc-newton',
  title: T('Bài 4: Nhị thức Newton', 'Lesson 4: Newton’s Binomial Theorem'),
  chapter: T('Chuyên đề 2. Phương pháp quy nạp toán học. Nhị thức Newton', 'Topic 2. Mathematical Induction. Newton’s Binomial Theorem'),
  book: T(
    'Toán 10 – Chuyên đề học tập – Kết nối tri thức với cuộc sống · Trang 32–37',
    'Grade 10 Mathematics – Study Topics – Knowledge Connects with Life · Pages 32–37'
  ),
  pageRange: [32, 37] as [number, number],
  terms: [
    T('Tam giác Pascal', 'Pascal’s triangle'),
    T('Hệ số', 'Coefficient'),
    T('Nhị thức Newton', 'Newton’s binomial'),
  ],
  skills: [
    T('Xác định các hệ số trong khai triển nhị thức Newton thông qua tam giác Pascal.', 'Determine the coefficients in the binomial expansion through Pascal’s triangle.'),
    T('Khai triển nhị thức Newton $(a + b)^n$ bằng cách sử dụng tam giác Pascal hoặc sử dụng công thức tổ hợp.', 'Expand the binomial $(a + b)^n$ using Pascal’s triangle or the combination formula.'),
    T('Xác định hệ số của $x^k$ trong khai triển $(ax + b)^n$ thành đa thức.', 'Determine the coefficient of $x^k$ in the expansion of $(ax + b)^n$ as a polynomial.'),
  ],
  openingQuestion: T(
    r`Các hệ số trong khai triển của $(a + b)^n$ tạo thành tam giác như ở hình trên. Có thể xác định được một hàng bất kì của tam giác này và do đó tính được các hệ số hay không?`,
    r`The coefficients in the expansion of $(a + b)^n$ form a triangle as in the figure above. Can we determine any row of this triangle and therefore compute the coefficients?`
  ),
};

// ---------------------------------------------------------------------
// 1. CHUỖI GIAO DIỆN (không cần AI dịch)
// ---------------------------------------------------------------------
export const UI_STRINGS: Record<string, Bi> = {
  appTitle: T('Trợ lý học Toán 10 – Nhị thức Newton', 'Grade 10 Math Assistant – Newton’s Binomial Theorem'),
  tab1: T('Lý thuyết', 'Theory'),
  tab2: T('Phòng thí nghiệm', 'Solver Lab'),
  tab3: T('SGK tương tác', 'Interactive Textbook'),
  tab4: T('Luyện tập', 'Practice'),
  tab5: T('Gia sư AI', 'AI Tutor'),
  formulaSheet: T('Công thức cần nhớ', 'Key Formulas'),
  glossary: T('Bảng tra từ vựng', 'Glossary'),
  hint: T('Gợi ý từng bước', 'Step-by-step hint'),
  nextHint: T('Gợi ý tiếp', 'Next hint'),
  solution: T('Lời giải chi tiết', 'Full solution'),
  listenProblem: T('Nghe đề', 'Listen to problem'),
  listenSolution: T('Nghe lời giải', 'Listen to solution'),
  stop: T('Dừng', 'Stop'),
  readToCheck: T('Đọc để kiểm tra', 'Read to check'),
  listen: T('Nghe', 'Listen'),
  submit: T('Chấm điểm', 'Check answers'),
  retry: T('Làm lại', 'Try again'),
  correct: T('Chính xác!', 'Correct!'),
  wrong: T('Chưa đúng', 'Not quite'),
  true_: T('Đúng', 'True'),
  false_: T('Sai', 'False'),
  yourAnswer: T('Nhập đáp số', 'Type your answer'),
  pitfall: T('Mẹo tránh bẫy', 'Watch out'),
  simple: T('Hiểu nhanh', 'Quick idea'),
  page: T('Trang', 'Page'),
  level_basic: T('Cơ bản', 'Basic'),
  level_standard: T('Chuẩn', 'Standard'),
  level_advanced: T('Nâng cao', 'Advanced'),
  lv_nb: T('Nhận biết', 'Recall'),
  lv_th: T('Thông hiểu', 'Comprehension'),
  lv_vd: T('Vận dụng', 'Application'),
  part1: T('Phần I. Trắc nghiệm nhiều lựa chọn', 'Part I. Multiple choice'),
  part2: T('Phần II. Trắc nghiệm Đúng/Sai', 'Part II. True/False'),
  part3: T('Phần III. Trả lời ngắn', 'Part III. Short answer'),
  // Nhãn các dòng trong thẻ từ vựng (Glossary dạng danh sách, không kẻ bảng)
  g_term: T('Từ tiếng Anh', 'English term'),
  g_ipa: T('Phiên âm IPA', 'IPA'),
  g_read: T('Cách đọc (bồi)', 'Sounds like (Vietnamese)'),
  g_vi: T('Nghĩa tiếng Việt', 'Vietnamese meaning'),
  g_listen: T('Nghe', 'Listen'),
  g_check: T('Đọc để kiểm tra', 'Read to check'),
  g_example: T('Ví dụ', 'Example'),
  speechUnsupported: T(
    'Trình duyệt này không hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome hoặc Edge để dùng nút “Đọc để kiểm tra”.',
    'This browser does not support speech recognition. Please use Chrome or Edge for the “Read to check” button.'
  ),
};

// ---------------------------------------------------------------------
// 2. LÝ THUYẾT (Tab 1) – 5 mục, có canvas tương tác
//    canvas: 'pascal' | 'props' | 'expand' | 'coef' | 'subsets'  (xem prompt)
// ---------------------------------------------------------------------
export const THEORY_SECTIONS = [
  {
    id: 'muc-1',
    pages: '32–33',
    canvas: 'pascal',
    title: T('1. Tam giác Pascal (HĐ1, HĐ2)', '1. Pascal’s triangle (Activities 1, 2)'),
    theory: [
      T(
        r`Quan sát các khai triển: $(a + b)^0 = 1$; $(a + b)^1 = 1a + 1b$; $(a + b)^2 = 1a^2 + 2ab + 1b^2$; $(a + b)^3 = 1a^3 + 3a^2b + 3ab^2 + 1b^3$; $(a + b)^4 = 1a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + 1b^4$; $(a + b)^5 = 1a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + 1b^5$. Các hệ số tạo thành một tam giác số.`,
        r`Observe the expansions: $(a + b)^0 = 1$; $(a + b)^1 = 1a + 1b$; $(a + b)^2 = 1a^2 + 2ab + 1b^2$; $(a + b)^3 = 1a^3 + 3a^2b + 3ab^2 + 1b^3$; $(a + b)^4 = 1a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + 1b^4$; $(a + b)^5 = 1a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + 1b^5$. The coefficients form a triangle of numbers.`
      ),
      T(
        r`Trong khai triển của $(a + b)^n$ (với $n = 1, 2, 3, 4, 5$): (1) có $n + 1$ số hạng, số hạng đầu tiên là $a^n$ và số hạng cuối cùng là $b^n$; (2) tổng số mũ của $a$ và $b$ trong mỗi số hạng đều bằng $n$; (3) số mũ của $a$ giảm $1$ đơn vị và số mũ của $b$ tăng $1$ đơn vị khi chuyển từ số hạng này đến số hạng tiếp theo, tính từ trái sang phải.`,
        r`In the expansion of $(a + b)^n$ (for $n = 1, 2, 3, 4, 5$): (1) there are $n + 1$ terms, the first term is $a^n$ and the last term is $b^n$; (2) the sum of the exponents of $a$ and $b$ in each term equals $n$; (3) the exponent of $a$ decreases by $1$ and the exponent of $b$ increases by $1$ when moving from one term to the next, from left to right.`
      ),
      T(
        r`Tam giác Pascal: viết các hệ số của khai triển $(a + b)^n$ với $n = 0, 1, 2, \dots$ thành các hàng. Hàng đầu quy ước gọi là hàng $0$; hàng $n$ ứng với các hệ số trong khai triển nhị thức $(a + b)^n$. Trong tam giác Pascal: mọi số (khác $1$) đều là tổng của hai số ở ngay phía trên nó.
Hàng 0: $1$
Hàng 1: $1\ \ 1$
Hàng 2: $1\ \ 2\ \ 1$
Hàng 3: $1\ \ 3\ \ 3\ \ 1$
Hàng 4: $1\ \ 4\ \ 6\ \ 4\ \ 1$
Hàng 5: $1\ \ 5\ \ 10\ \ 10\ \ 5\ \ 1$
Hàng 6: $1\ \ 6\ \ 15\ \ 20\ \ 15\ \ 6\ \ 1$`,
        r`Pascal’s triangle: write the coefficients of the expansion of $(a + b)^n$ for $n = 0, 1, 2, \dots$ in rows. The first row is by convention called row $0$; row $n$ corresponds to the coefficients in the expansion of $(a + b)^n$. In Pascal’s triangle: every number (other than $1$) is the sum of the two numbers directly above it.
Row 0: $1$
Row 1: $1\ \ 1$
Row 2: $1\ \ 2\ \ 1$
Row 3: $1\ \ 3\ \ 3\ \ 1$
Row 4: $1\ \ 4\ \ 6\ \ 4\ \ 1$
Row 5: $1\ \ 5\ \ 10\ \ 10\ \ 5\ \ 1$
Row 6: $1\ \ 6\ \ 15\ \ 20\ \ 15\ \ 6\ \ 1$`
      ),
      T(
        r`Từ tính chất này ta có thể tìm bất kì hàng nào của tam giác Pascal từ hàng ở ngay phía trên nó. Ví dụ hàng $6$ từ hàng $5$: $1 + 5 = 6$, $5 + 10 = 15$, $10 + 10 = 20$, rồi đối xứng. Hàng $7$: $1, 7, 21, 35, 35, 21, 7, 1$; hàng $8$: $1, 8, 28, 56, 70, 56, 28, 8, 1$.`,
        r`From this property we can find any row of Pascal’s triangle from the row directly above it. For example row $6$ from row $5$: $1 + 5 = 6$, $5 + 10 = 15$, $10 + 10 = 20$, then symmetric. Row $7$: $1, 7, 21, 35, 35, 21, 7, 1$; row $8$: $1, 8, 28, 56, 70, 56, 28, 8, 1$.`
      ),
    ],
    simple: T(
      r`Mỗi số trong tam giác bằng “số trên bên trái cộng số trên bên phải”; hai bên rìa luôn là $1$. Hàng $n$ cho các hệ số của $(a + b)^n$.`,
      r`Each number in the triangle equals “the upper-left number plus the upper-right number”; both edges are always $1$. Row $n$ gives the coefficients of $(a + b)^n$.`
    ),
    pitfall: T(
      r`Hàng đầu tiên là hàng $0$ (không phải hàng $1$): hàng $n$ có $n + 1$ số.
Chỉ các số “khác $1$” mới là tổng của hai số phía trên; hai số $1$ ở hai đầu mỗi hàng thì không.
Tam giác Pascal chỉ cho HỆ SỐ; vẫn phải viết đúng luỹ thừa của $a$ (giảm dần) và $b$ (tăng dần).
Hàng $n$ đối xứng qua giữa nên chỉ cần tính một nửa hàng.`,
      r`The first row is row $0$ (not row $1$): row $n$ has $n + 1$ numbers.
Only the numbers “other than $1$” are sums of two numbers above; the two $1$s at the ends of each row are not.
Pascal’s triangle gives only the COEFFICIENTS; you must still write the powers of $a$ (decreasing) and $b$ (increasing) correctly.
Row $n$ is symmetric about its middle, so only half a row needs computing.`
    ),
  },
  {
    id: 'muc-2',
    pages: '34–35',
    canvas: 'props',
    title: T('2. Tính chất của các số C_n^k (HĐ3)', '2. Properties of the numbers C_n^k (Activity 3)'),
    theory: [
      T(
        r`Viết các khai triển theo kí hiệu tổ hợp: $(a + b)^1 = C_1^0a + C_1^1b$; $(a + b)^2 = C_2^0a^2 + C_2^1ab + C_2^2b^2$; $(a + b)^3 = C_3^0a^3 + C_3^1a^2b + C_3^2ab^2 + C_3^3b^3$; $(a + b)^4 = C_4^0a^4 + C_4^1a^3b + C_4^2a^2b^2 + C_4^3ab^3 + C_4^4b^4$. Các hệ số của hai số hạng cách đều số hạng đầu và số hạng cuối luôn bằng nhau (ví dụ $C_4^1 = C_4^3 = 4$, $C_5^2 = C_5^3 = 10$).`,
        r`Write the expansions with combination notation: $(a + b)^1 = C_1^0a + C_1^1b$; $(a + b)^2 = C_2^0a^2 + C_2^1ab + C_2^2b^2$; $(a + b)^3 = C_3^0a^3 + C_3^1a^2b + C_3^2ab^2 + C_3^3b^3$; $(a + b)^4 = C_4^0a^4 + C_4^1a^3b + C_4^2a^2b^2 + C_4^3ab^3 + C_4^4b^4$. The coefficients of two terms equally distant from the first and last terms are always equal (for example $C_4^1 = C_4^3 = 4$, $C_5^2 = C_5^3 = 10$).`
      ),
      T(
        r`Tính chất của các số $C_n^k$:
• $C_n^k = C_n^{n-k}$ ($0 \le k \le n$) (Tính chất đối xứng).
• $C_{n-1}^{k-1} + C_{n-1}^k = C_n^k$ ($1 \le k \le n$) (Hệ thức Pascal).`,
        r`Properties of the numbers $C_n^k$:
• $C_n^k = C_n^{n-k}$ ($0 \le k \le n$) (Symmetry property).
• $C_{n-1}^{k-1} + C_{n-1}^k = C_n^k$ ($1 \le k \le n$) (Pascal’s identity).`
      ),
      T(
        r`Chứng minh bằng công thức $C_n^k = \dfrac{n!}{k!\,(n - k)!}$: đối xứng vì $C_n^{n-k} = \dfrac{n!}{(n - k)!\,k!} = C_n^k$; hệ thức Pascal: $C_{n-1}^{k-1} + C_{n-1}^k = \dfrac{(n - 1)!}{(k - 1)!\,(n - k)!} + \dfrac{(n - 1)!}{k!\,(n - 1 - k)!} = \dfrac{(n - 1)!}{k!\,(n - k)!}\,[k + (n - k)] = \dfrac{n!}{k!\,(n - k)!} = C_n^k$.`,
        r`Proof using $C_n^k = \dfrac{n!}{k!\,(n - k)!}$: symmetry since $C_n^{n-k} = \dfrac{n!}{(n - k)!\,k!} = C_n^k$; Pascal’s identity: $C_{n-1}^{k-1} + C_{n-1}^k = \dfrac{(n - 1)!}{(k - 1)!\,(n - k)!} + \dfrac{(n - 1)!}{k!\,(n - 1 - k)!} = \dfrac{(n - 1)!}{k!\,(n - k)!}\,[k + (n - k)] = \dfrac{n!}{k!\,(n - k)!} = C_n^k$.`
      ),
      T(
        r`Tam giác Pascal viết bằng tổ hợp: hàng $n$ là $C_n^0, C_n^1, \dots, C_n^n$; quy tắc “mỗi số bằng tổng hai số ở ngay phía trên” chính là hệ thức Pascal, còn tính đối xứng của mỗi hàng chính là $C_n^k = C_n^{n-k}$.`,
        r`Pascal’s triangle in combination notation: row $n$ is $C_n^0, C_n^1, \dots, C_n^n$; the rule “each number is the sum of the two numbers directly above” is exactly Pascal’s identity, and the symmetry of each row is $C_n^k = C_n^{n-k}$.`
      ),
    ],
    simple: T(
      r`$C_n^k$ là số cách chọn $k$ phần tử từ $n$ phần tử: chọn $k$ phần tử để lấy cũng như chọn $n - k$ phần tử để bỏ (đối xứng). Hệ thức Pascal: tổng hai số hàng trên cho số ở hàng dưới.`,
      r`$C_n^k$ is the number of ways to choose $k$ elements from $n$: choosing $k$ to take is the same as choosing $n - k$ to leave out (symmetry). Pascal’s identity: two numbers in the upper row add up to the number below.`
    ),
    pitfall: T(
      r`Hệ thức Pascal có điều kiện $1 \le k \le n$; hai số ở hàng trên có chỉ số dưới là $n - 1$, còn số ở hàng dưới có chỉ số dưới là $n$.
Đối xứng là $C_n^k = C_n^{n-k}$, KHÔNG phải $C_n^k = C_n^{k+1}$.
$0! = 1$ nên $C_n^0 = C_n^n = 1$.
Khi chứng minh bằng giai thừa, quy đồng cẩn thận: $(k - 1)! \cdot k = k!$ và $(n - k)! = (n - k) \cdot (n - k - 1)!$.`,
      r`Pascal’s identity requires $1 \le k \le n$; the two numbers in the upper row have lower index $n - 1$, and the number in the lower row has lower index $n$.
Symmetry is $C_n^k = C_n^{n-k}$, NOT $C_n^k = C_n^{k+1}$.
$0! = 1$, so $C_n^0 = C_n^n = 1$.
When proving with factorials, use a common denominator carefully: $(k - 1)! \cdot k = k!$ and $(n - k)! = (n - k) \cdot (n - k - 1)!$.`
    ),
  },
  {
    id: 'muc-3',
    pages: '35',
    canvas: 'expand',
    title: T('3. Công thức nhị thức Newton (HĐ4)', '3. Newton’s binomial formula (Activity 4)'),
    theory: [
      T(
        r`Công thức nhị thức Newton: $(a + b)^n = C_n^0a^n + C_n^1a^{n-1}b + \cdots + C_n^{n-1}ab^{n-1} + C_n^nb^n$ (1), đúng với mọi số nguyên dương $n$.`,
        r`Newton’s binomial formula: $(a + b)^n = C_n^0a^n + C_n^1a^{n-1}b + \cdots + C_n^{n-1}ab^{n-1} + C_n^nb^n$ (1), true for every positive integer $n$.`
      ),
      T(
        r`Chứng minh (1) bằng quy nạp theo $n$. Khi $n = 1$: $(a + b)^1 = a + b = C_1^0a + C_1^1b$. Giả sử (1) đúng với $n = m$; ta chứng minh nó đúng với $n = m + 1$: $(a + b)^{m+1} = (a + b)^m(a + b)$; nhân từng số hạng của khai triển $(a + b)^m$ với $a$ rồi với $b$ và cộng lại, các số hạng chứa $a^{m+1-k}b^k$ có hệ số $C_m^k + C_m^{k-1}$. Vì $C_m^0 = 1 = C_{m+1}^0$, $C_m^m = 1 = C_{m+1}^{m+1}$ và $C_m^k + C_m^{k-1} = C_{m+1}^k$ (hệ thức Pascal) nên ta được khai triển của $(a + b)^{m+1}$.`,
        r`Prove (1) by induction on $n$. For $n = 1$: $(a + b)^1 = a + b = C_1^0a + C_1^1b$. Assume (1) holds for $n = m$; we prove it for $n = m + 1$: $(a + b)^{m+1} = (a + b)^m(a + b)$; multiply each term of the expansion of $(a + b)^m$ by $a$ and then by $b$ and add up; the terms containing $a^{m+1-k}b^k$ have coefficient $C_m^k + C_m^{k-1}$. Since $C_m^0 = 1 = C_{m+1}^0$, $C_m^m = 1 = C_{m+1}^{m+1}$ and $C_m^k + C_m^{k-1} = C_{m+1}^k$ (Pascal’s identity), we get the expansion of $(a + b)^{m+1}$.`
      ),
      T(
        r`Chú ý: Số hạng thứ $(k + 1)$ trong khai triển của $(a + b)^n$ thành dạng (1) là $T_{k+1} = C_n^ka^{n-k}b^k$.`,
        r`Note: The $(k + 1)$-th term in the expansion of $(a + b)^n$ in form (1) is $T_{k+1} = C_n^ka^{n-k}b^k$.`
      ),
      T(
        r`Hai cách khai triển: (1) dùng tam giác Pascal: lấy hàng $n$ làm hệ số rồi thay $a, b$; (2) dùng công thức tổ hợp: $T_{k+1} = C_n^ka^{n-k}b^k$ với $k = 0, 1, \dots, n$ (chỉ cần tính $C_n^k$ cho nửa đầu rồi dùng tính chất đối xứng). Ví dụ: $(3 - 2x)^5 = 243 - 810x + 1080x^2 - 720x^3 + 240x^4 - 32x^5$ và $(3x - 2)^4 = 81x^4 - 216x^3 + 216x^2 - 96x + 16$.`,
        r`Two ways to expand: (1) with Pascal’s triangle: take row $n$ as coefficients and substitute $a, b$; (2) with the combination formula: $T_{k+1} = C_n^ka^{n-k}b^k$ for $k = 0, 1, \dots, n$ (compute $C_n^k$ only for the first half and use symmetry). Examples: $(3 - 2x)^5 = 243 - 810x + 1080x^2 - 720x^3 + 240x^4 - 32x^5$ and $(3x - 2)^4 = 81x^4 - 216x^3 + 216x^2 - 96x + 16$.`
      ),
    ],
    simple: T(
      r`Công thức nhị thức là “tam giác Pascal + luỹ thừa”: hệ số lấy từ hàng $n$, luỹ thừa của $a$ giảm từ $n$ về $0$, luỹ thừa của $b$ tăng từ $0$ lên $n$.`,
      r`The binomial formula is “Pascal’s triangle + powers”: coefficients from row $n$, the power of $a$ decreases from $n$ to $0$, the power of $b$ increases from $0$ to $n$.`
    ),
    pitfall: T(
      r`Khi $a$ hoặc $b$ có hệ số hay dấu âm, đặt trong ngoặc: $(3x - 2)^4$ có $b = -2$ nên $(-2)^3 = -8$, $(-2)^4 = 16$.
Dấu xen kẽ: nếu $b < 0$ thì các số hạng đổi dấu lần lượt $+, -, +, -, \dots$
Luỹ thừa của cả hệ số lẫn biến: $(3x)^3 = 27x^3$, không phải $3x^3$.
Số hạng thứ $k + 1$ ứng với chỉ số $k$ (bắt đầu từ $k = 0$).`,
      r`When $a$ or $b$ has a coefficient or negative sign, put it in parentheses: $(3x - 2)^4$ has $b = -2$, so $(-2)^3 = -8$, $(-2)^4 = 16$.
Alternating signs: if $b < 0$ the terms alternate $+, -, +, -, \dots$
Raise both the coefficient and the variable to the power: $(3x)^3 = 27x^3$, not $3x^3$.
The $(k + 1)$-th term corresponds to index $k$ (starting from $k = 0$).`
    ),
  },
  {
    id: 'muc-4',
    pages: '36',
    canvas: 'coef',
    title: T('4. Hệ số của x^k trong khai triển (ax + b)^n', '4. The coefficient of x^k in the expansion of (ax + b)^n'),
    theory: [
      T(
        r`Số hạng chứa $x^k$ trong khai triển của $(ax + b)^n$ là $C_n^{n-k}(ax)^kb^{n-k}$ hay $C_n^{n-k}a^kb^{n-k}x^k$. Do đó, hệ số của $x^k$ trong khai triển của $(ax + b)^n$ là $C_n^{n-k}a^kb^{n-k}$.`,
        r`The term containing $x^k$ in the expansion of $(ax + b)^n$ is $C_n^{n-k}(ax)^kb^{n-k}$, i.e. $C_n^{n-k}a^kb^{n-k}x^k$. Hence the coefficient of $x^k$ in the expansion of $(ax + b)^n$ is $C_n^{n-k}a^kb^{n-k}$.`
      ),
      T(
        r`Ví dụ 5: hệ số của $x^4$ trong $(x + 2)^{10}$ là $C_{10}^6 \cdot 2^6 = 210 \cdot 64 = 13\,440$.`,
        r`Example 5: the coefficient of $x^4$ in $(x + 2)^{10}$ is $C_{10}^6 \cdot 2^6 = 210 \cdot 64 = 13{,}440$.`
      ),
      T(
        r`Mẹo: để tính tổng các hệ số của đa thức $P(x)$ ta cho $x = 1$ (tổng $= P(1)$); để tính hiệu giữa tổng hệ số các luỹ thừa chẵn và lẻ ta cho $x = -1$. Ví dụ Ví dụ 6: từ $(x + 3)^n$ cho $x = 1$ được $4^n = C_n^03^n + C_n^13^{n-1} + \cdots + C_n^n$; nếu vế phải bằng $64 = 4^3$ thì $n = 3$.`,
        r`Tip: to find the sum of the coefficients of a polynomial $P(x)$ set $x = 1$ (the sum is $P(1)$); to compare the sums of coefficients of even and odd powers set $x = -1$. Example 6: from $(x + 3)^n$ set $x = 1$ to get $4^n = C_n^03^n + C_n^13^{n-1} + \cdots + C_n^n$; if the right side equals $64 = 4^3$ then $n = 3$.`
      ),
    ],
    simple: T(
      r`Để lấy hệ số của $x^k$ ta chỉ cần số hạng tổng quát: chọn $k$ thừa số lấy $ax$, còn $n - k$ thừa số lấy $b$.`,
      r`To get the coefficient of $x^k$ we only need the general term: choose $k$ factors that contribute $ax$ and the other $n - k$ factors contribute $b$.`
    ),
    pitfall: T(
      r`Luỹ thừa của $x$ là $k$ nên hệ số tổ hợp là $C_n^{n-k}$ (hoặc $C_n^k$ – hai số này bằng nhau).
Nhớ luỹ thừa cả hệ số: $(ax)^k = a^kx^k$; với $(2 - 3x)^{10}$ thì $a = -3$, $b = 2$.
“Tổng các hệ số” là giá trị đa thức tại $x = 1$ (kể cả các hệ số âm).
Với $x(1 - 2x)^5$ cần hệ số $x^4$ của $(1 - 2x)^5$ rồi mới nhân với $x$.`,
      r`The power of $x$ is $k$, so the binomial coefficient is $C_n^{n-k}$ (or $C_n^k$ – these are equal).
Remember to raise the coefficient too: $(ax)^k = a^kx^k$; for $(2 - 3x)^{10}$ we have $a = -3$, $b = 2$.
“Sum of the coefficients” is the value of the polynomial at $x = 1$ (including negative coefficients).
For $x(1 - 2x)^5$ you need the $x^4$ coefficient of $(1 - 2x)^5$ before multiplying by $x$.`
    ),
  },
  {
    id: 'muc-5',
    pages: '36–37',
    canvas: 'subsets',
    title: T('5. Ứng dụng: số tập con và các tổng tổ hợp', '5. Applications: number of subsets and sums of combinations'),
    theory: [
      T(
        r`Số các tập con của tập hợp có $n$ phần tử: $C_n^k$ là số tập con gồm $k$ phần tử của một tập hợp có $n$ phần tử. Khai triển $(1 + x)^n = C_n^0 + C_n^1x + C_n^2x^2 + \cdots + C_n^nx^n$.`,
        r`Number of subsets of an $n$-element set: $C_n^k$ is the number of $k$-element subsets of an $n$-element set. Expand $(1 + x)^n = C_n^0 + C_n^1x + C_n^2x^2 + \cdots + C_n^nx^n$.`
      ),
      T(
        r`Cho $x = 1$: $2^n = C_n^0 + C_n^1 + \cdots + C_n^n$, tức là một tập hợp có $n$ phần tử có tất cả $2^n$ tập con (cộng số tập con theo từng số phần tử $k = 0, 1, \dots, n$).`,
        r`Setting $x = 1$: $2^n = C_n^0 + C_n^1 + \cdots + C_n^n$, i.e. an $n$-element set has $2^n$ subsets in total (adding the numbers of subsets with $k = 0, 1, \dots, n$ elements).`
      ),
      T(
        r`Cho $x = -1$: $0 = C_n^0 - C_n^1 + C_n^2 - \cdots + (-1)^nC_n^n$ (với $n \ge 1$), nghĩa là số tập con có số phần tử chẵn bằng số tập con có số phần tử lẻ; mỗi loại bằng $2^{n-1}$.`,
        r`Setting $x = -1$: $0 = C_n^0 - C_n^1 + C_n^2 - \cdots + (-1)^nC_n^n$ (for $n \ge 1$), meaning the number of subsets with an even number of elements equals the number with an odd number of elements; each equals $2^{n-1}$.`
      ),
      T(
        r`Tổng tổ hợp bằng cách chọn $a$, $b$ phù hợp trong $(a + b)^n$: $\sum_{k=0}^{n} C_n^k\,2^k = (1 + 2)^n = 3^n$ (Bài 2.17), $\sum_{k=0}^{n} C_n^k\,(-2)^k = (1 - 2)^n = (-1)^n$ (Bài 2.15). Tổng các số tổ hợp có chỉ số dưới chẵn của $2n$: $C_{2n}^0 + C_{2n}^2 + \cdots + C_{2n}^{2n} = 2^{2n-1}$ (Bài 2.16).`,
        r`Sums of combinations by choosing $a$, $b$ suitably in $(a + b)^n$: $\sum_{k=0}^{n} C_n^k\,2^k = (1 + 2)^n = 3^n$ (Exercise 2.17), $\sum_{k=0}^{n} C_n^k\,(-2)^k = (1 - 2)^n = (-1)^n$ (Exercise 2.15). The sum of combinations with even upper index of $2n$: $C_{2n}^0 + C_{2n}^2 + \cdots + C_{2n}^{2n} = 2^{2n-1}$ (Exercise 2.16).`
      ),
    ],
    simple: T(
      r`Cho $x$ những giá trị đặc biệt ($1$, $-1$, $2$, …) trong $(1 + x)^n$ hoặc $(a + b)^n$ để biến một tổng dài các tổ hợp thành một biểu thức gọn.`,
      r`Substitute special values of $x$ ($1$, $-1$, $2$, …) in $(1 + x)^n$ or $(a + b)^n$ to turn a long sum of combinations into a compact expression.`
    ),
    pitfall: T(
      r`Các tổng như $C_n^0 + C_n^1 + \cdots + C_n^n$ bắt đầu từ $k = 0$ (tập rỗng cũng là một tập con).
Với dấu xen kẽ phải chọn $b$ âm: $(1 - 2)^n$ chứ không phải $(1 + 2)^n$.
Khi hệ số có luỹ thừa của $2$ hay $3$, hãy nhận ra $a^{n-k}b^k$ để chọn đúng $a, b$.
Tổng các hệ số chẵn bằng một nửa $2^{2n}$: $2^{2n-1}$ (suy ra từ $(1+1)^{2n} + (1-1)^{2n}$).`,
      r`Sums such as $C_n^0 + C_n^1 + \cdots + C_n^n$ start from $k = 0$ (the empty set is also a subset).
For alternating signs choose a negative $b$: $(1 - 2)^n$, not $(1 + 2)^n$.
When the terms contain powers of $2$ or $3$, recognize $a^{n-k}b^k$ to choose $a, b$ correctly.
The sum of the even-indexed terms is half of $2^{2n}$: $2^{2n-1}$ (from $(1 + 1)^{2n} + (1 - 1)^{2n}$).`
    ),
  },
];

// ---------------------------------------------------------------------
// 3. BẢNG CÔNG THỨC CẦN NHỚ (Drawer + bản rút gọn ở Tab 1)
// ---------------------------------------------------------------------
export const FORMULA_SHEET = [
  {
    group: T('Tam giác Pascal', 'Pascal’s triangle'),
    rows: [
      {
        name: T('Quy tắc', 'Rule'),
        tex: T(r`C_n^k = C_{n-1}^{k-1} + C_{n-1}^k`, r`C_n^k = C_{n-1}^{k-1} + C_{n-1}^k`),
        note: T(r`Mọi số (khác $1$) là tổng của hai số ở ngay phía trên nó. Hàng $n$ ứng với $(a + b)^n$.`, r`Every number (other than $1$) is the sum of the two numbers directly above it. Row $n$ corresponds to $(a + b)^n$.`),
      },
      {
        name: T('Hàng 5, 6, 7', 'Rows 5, 6, 7'),
        tex: T(r`1,\ 5,\ 10,\ 10,\ 5,\ 1`, r`1,\ 5,\ 10,\ 10,\ 5,\ 1`),
        note: T(r`Hàng $6$: $1, 6, 15, 20, 15, 6, 1$; hàng $7$: $1, 7, 21, 35, 35, 21, 7, 1$; hàng $8$: $1, 8, 28, 56, 70, 56, 28, 8, 1$.`, r`Row $6$: $1, 6, 15, 20, 15, 6, 1$; row $7$: $1, 7, 21, 35, 35, 21, 7, 1$; row $8$: $1, 8, 28, 56, 70, 56, 28, 8, 1$.`),
      },
    ],
  },
  {
    group: T('Tính chất của C_n^k', 'Properties of C_n^k'),
    rows: [
      {
        name: T('Công thức tổ hợp', 'Combination formula'),
        tex: T(r`C_n^k = \dfrac{n!}{k!\,(n - k)!}`, r`C_n^k = \dfrac{n!}{k!\,(n - k)!}`),
        note: T(r`$C_n^0 = C_n^n = 1$.`, r`$C_n^0 = C_n^n = 1$.`),
      },
      {
        name: T('Tính chất đối xứng', 'Symmetry property'),
        tex: T(r`C_n^k = C_n^{n-k} \quad (0 \le k \le n)`, r`C_n^k = C_n^{n-k} \quad (0 \le k \le n)`),
        note: T(r`Ví dụ $C_6^4 = C_6^2 = 15$.`, r`Example $C_6^4 = C_6^2 = 15$.`),
      },
      {
        name: T('Hệ thức Pascal', 'Pascal’s identity'),
        tex: T(r`C_{n-1}^{k-1} + C_{n-1}^k = C_n^k \quad (1 \le k \le n)`, r`C_{n-1}^{k-1} + C_{n-1}^k = C_n^k \quad (1 \le k \le n)`),
        note: T(r`Ví dụ $C_5^1 + C_5^2 = 5 + 10 = 15 = C_6^2$.`, r`Example $C_5^1 + C_5^2 = 5 + 10 = 15 = C_6^2$.`),
      },
    ],
  },
  {
    group: T('Nhị thức Newton', 'Newton’s binomial theorem'),
    rows: [
      {
        name: T('Công thức khai triển', 'Expansion formula'),
        tex: T(r`(a + b)^n = C_n^0a^n + C_n^1a^{n-1}b + \cdots + C_n^{n-1}ab^{n-1} + C_n^nb^n`, r`(a + b)^n = C_n^0a^n + C_n^1a^{n-1}b + \cdots + C_n^{n-1}ab^{n-1} + C_n^nb^n`),
        note: T(r`Có $n + 1$ số hạng; đúng với mọi số nguyên dương $n$.`, r`It has $n + 1$ terms; true for every positive integer $n$.`),
      },
      {
        name: T('Số hạng thứ $k + 1$', 'The $(k + 1)$-th term'),
        tex: T(r`T_{k+1} = C_n^ka^{n-k}b^k`, r`T_{k+1} = C_n^ka^{n-k}b^k`),
        note: T(r`$k = 0, 1, \dots, n$.`, r`$k = 0, 1, \dots, n$.`),
      },
      {
        name: T('Hệ số của $x^k$ trong $(ax + b)^n$', 'Coefficient of $x^k$ in $(ax + b)^n$'),
        tex: T(r`C_n^{n-k}\,a^kb^{n-k}`, r`C_n^{n-k}\,a^kb^{n-k}`),
        note: T(r`Ví dụ $(x + 2)^{10}$, $k = 4$: $C_{10}^6 \cdot 2^6 = 13\,440$.`, r`Example $(x + 2)^{10}$, $k = 4$: $C_{10}^6 \cdot 2^6 = 13{,}440$.`),
      },
    ],
  },
  {
    group: T('Các tổng tổ hợp hay gặp', 'Common sums of combinations'),
    rows: [
      {
        name: T('Cho $x = 1$ trong $(1 + x)^n$', 'Set $x = 1$ in $(1 + x)^n$'),
        tex: T(r`C_n^0 + C_n^1 + \cdots + C_n^n = 2^n`, r`C_n^0 + C_n^1 + \cdots + C_n^n = 2^n`),
        note: T(r`Số tất cả các tập con của tập hợp có $n$ phần tử.`, r`The number of all subsets of an $n$-element set.`),
      },
      {
        name: T('Cho $x = -1$', 'Set $x = -1$'),
        tex: T(r`C_n^0 - C_n^1 + C_n^2 - \cdots + (-1)^nC_n^n = 0`, r`C_n^0 - C_n^1 + C_n^2 - \cdots + (-1)^nC_n^n = 0`),
        note: T(r`Với $n \ge 1$: số tập con chẵn bằng số tập con lẻ.`, r`For $n \ge 1$: the number of even-sized subsets equals the number of odd-sized ones.`),
      },
      {
        name: T('Chọn $a = 1$, $b = 2$', 'Choose $a = 1$, $b = 2$'),
        tex: T(r`C_n^0 + 2C_n^1 + 2^2C_n^2 + \cdots + 2^nC_n^n = 3^n`, r`C_n^0 + 2C_n^1 + 2^2C_n^2 + \cdots + 2^nC_n^n = 3^n`),
        note: T(r`Bài 2.17.`, r`Exercise 2.17.`),
      },
      {
        name: T('Các chỉ số chẵn', 'Even upper indices'),
        tex: T(r`C_{2n}^0 + C_{2n}^2 + \cdots + C_{2n}^{2n} = 2^{2n-1}`, r`C_{2n}^0 + C_{2n}^2 + \cdots + C_{2n}^{2n} = 2^{2n-1}`),
        note: T(r`Bài 2.16.`, r`Exercise 2.16.`),
      },
      {
        name: T('Tổng các hệ số của đa thức', 'Sum of the coefficients of a polynomial'),
        tex: T(r`P(1)`, r`P(1)`),
        note: T(r`Ví dụ $(3x - 5)^4$: tổng hệ số $= (3 - 5)^4 = 16$.`, r`Example $(3x - 5)^4$: sum of coefficients $= (3 - 5)^4 = 16$.`),
      },
    ],
  },
];

// ---------------------------------------------------------------------
// 4. TỪ VỰNG (chỉ hiện khi bật English) – THẺ XẾP DỌC, KHÔNG KẺ BẢNG
//    IPA không dùng ký tự tổ hợp · viRead: cách đọc "bồi" · cat: nhóm lọc
//    cat: core = nhị thức · tri = tam giác Pascal & tổ hợp · poly = đa thức & hệ số · set = tập hợp & tổng
// ---------------------------------------------------------------------
export type GlossaryEntry = {
  term: string; ipa: string; viRead: string; vi: string;
  cat: 'core' | 'tri' | 'poly' | 'set';
  example: string; exampleVi: string;
};
export const GLOSSARY: GlossaryEntry[] = [
  { term: 'binomial', ipa: '/baɪˈnoʊmiəl/', viRead: 'bai-nô-mi-ồ', vi: 'nhị thức', cat: 'core', example: 'A binomial has two terms.', exampleVi: 'Nhị thức có hai số hạng.' },
  { term: 'binomial theorem', ipa: '/baɪˈnoʊmiəl ˈθɪrəm/', viRead: 'bai-nô-mi-ồ thi-rầm', vi: 'công thức nhị thức Newton', cat: 'core', example: 'Use the binomial theorem to expand the power.', exampleVi: 'Dùng công thức nhị thức Newton để khai triển luỹ thừa.' },
  { term: 'expand', ipa: '/ɪkˈspænd/', viRead: 'ích-xpén-đ', vi: 'khai triển', cat: 'core', example: 'Expand the expression.', exampleVi: 'Hãy khai triển biểu thức.' },
  { term: 'expansion', ipa: '/ɪkˈspænʃən/', viRead: 'ích-xpén-sần', vi: 'khai triển (kết quả)', cat: 'core', example: 'Write the expansion of a plus b to the sixth power.', exampleVi: 'Viết khai triển của (a + b)⁶.' },
  { term: 'term', ipa: '/tɜrm/', viRead: 'tơm', vi: 'số hạng', cat: 'core', example: 'The expansion has seven terms.', exampleVi: 'Khai triển có bảy số hạng.' },
  { term: 'general term', ipa: '/ˈdʒɛnrəl tɜrm/', viRead: 'gen-rồ tơm', vi: 'số hạng tổng quát', cat: 'core', example: 'The general term is T sub k plus one.', exampleVi: 'Số hạng tổng quát là T_{k+1}.' },
  { term: 'exponent', ipa: '/ˈɛkspoʊnənt/', viRead: 'éc-xpô-nần-t', vi: 'số mũ', cat: 'core', example: 'The exponent of a decreases by one.', exampleVi: 'Số mũ của a giảm một đơn vị.' },
  { term: 'power', ipa: '/ˈpaʊər/', viRead: 'pao-ơ', vi: 'luỹ thừa', cat: 'core', example: 'a to the power n.', exampleVi: 'a mũ n.' },
  { term: 'decrease', ipa: '/dɪˈkris/', viRead: 'đi-cri-x', vi: 'giảm', cat: 'core', example: 'The exponent of a decreases from n to zero.', exampleVi: 'Số mũ của a giảm từ n về 0.' },
  { term: 'increase', ipa: '/ɪnˈkris/', viRead: 'in-cri-x', vi: 'tăng', cat: 'core', example: 'The exponent of b increases from zero to n.', exampleVi: 'Số mũ của b tăng từ 0 lên n.' },
  { term: 'Pascal’s triangle', ipa: '/pæˈskælz ˈtraɪæŋɡəl/', viRead: 'pát-xcáo-z trai-ăng-gồ', vi: 'tam giác Pascal', cat: 'tri', example: 'Use Pascal’s triangle to find the coefficients.', exampleVi: 'Dùng tam giác Pascal để tìm các hệ số.' },
  { term: 'row', ipa: '/roʊ/', viRead: 'rô', vi: 'hàng', cat: 'tri', example: 'Row five is one, five, ten, ten, five, one.', exampleVi: 'Hàng 5 là 1, 5, 10, 10, 5, 1.' },
  { term: 'directly above', ipa: '/dəˈrɛktli əˈbʌv/', viRead: 'đờ-réc-li ờ-bâv', vi: 'ngay phía trên', cat: 'tri', example: 'Add the two numbers directly above.', exampleVi: 'Cộng hai số ngay phía trên.' },
  { term: 'combination', ipa: '/ˌkɑmbəˈneɪʃən/', viRead: 'cam-bờ-nê-sần', vi: 'tổ hợp', cat: 'tri', example: 'The number of combinations of k from n.', exampleVi: 'Số tổ hợp chập k của n.' },
  { term: 'factorial', ipa: '/fækˈtɔriəl/', viRead: 'phác-to-ri-ồ', vi: 'giai thừa', cat: 'tri', example: 'Five factorial equals one hundred twenty.', exampleVi: '5! bằng 120.' },
  { term: 'symmetry', ipa: '/ˈsɪmətri/', viRead: 'xím-mờ-tri', vi: 'tính đối xứng', cat: 'tri', example: 'Each row has symmetry.', exampleVi: 'Mỗi hàng có tính đối xứng.' },
  { term: 'symmetric', ipa: '/sɪˈmɛtrɪk/', viRead: 'xi-mét-trích', vi: 'đối xứng', cat: 'tri', example: 'Pascal’s triangle is symmetric.', exampleVi: 'Tam giác Pascal là đối xứng.' },
  { term: 'identity', ipa: '/aɪˈdɛntəti/', viRead: 'ai-đen-tờ-ti', vi: 'đẳng thức, hệ thức', cat: 'tri', example: 'This is Pascal’s identity.', exampleVi: 'Đây là hệ thức Pascal.' },
  { term: 'prove', ipa: '/pruv/', viRead: 'pru-v', vi: 'chứng minh', cat: 'tri', example: 'Prove the formula by induction.', exampleVi: 'Chứng minh công thức bằng quy nạp.' },
  { term: 'coefficient', ipa: '/ˌkoʊəˈfɪʃənt/', viRead: 'cô-ờ-phi-sần-t', vi: 'hệ số', cat: 'poly', example: 'Find the coefficient of x to the fourth.', exampleVi: 'Tìm hệ số của x⁴.' },
  { term: 'polynomial', ipa: '/ˌpɑliˈnoʊmiəl/', viRead: 'pa-li-nô-mi-ồ', vi: 'đa thức', cat: 'poly', example: 'Expand the expression into a polynomial.', exampleVi: 'Khai triển biểu thức thành đa thức.' },
  { term: 'constant term', ipa: '/ˈkɑnstənt tɜrm/', viRead: 'can-xờ-tần-t tơm', vi: 'số hạng không chứa x (hằng số)', cat: 'poly', example: 'The constant term is sixteen.', exampleVi: 'Số hạng không chứa x là 16.' },
  { term: 'sum of the coefficients', ipa: '/sʌm əv ðə ˌkoʊəˈfɪʃənts/', viRead: 'xâm ờv đờ cô-ờ-phi-sần-ts', vi: 'tổng các hệ số', cat: 'poly', example: 'Set x equals one to find the sum of the coefficients.', exampleVi: 'Cho x = 1 để tìm tổng các hệ số.' },
  { term: 'substitute', ipa: '/ˈsʌbstɪtut/', viRead: 'xấp-xtì-tut', vi: 'thay vào', cat: 'poly', example: 'Substitute x equals one.', exampleVi: 'Thay x = 1.' },
  { term: 'negative', ipa: '/ˈnɛɡətɪv/', viRead: 'ne-gờ-tịv', vi: 'âm', cat: 'poly', example: 'The coefficient is negative.', exampleVi: 'Hệ số là số âm.' },
  { term: 'alternating signs', ipa: '/ˈɔltərneɪtɪŋ saɪnz/', viRead: 'ol-tơ-nê-tinh sai-n-z', vi: 'dấu xen kẽ', cat: 'poly', example: 'The terms have alternating signs.', exampleVi: 'Các số hạng có dấu xen kẽ.' },
  { term: 'greatest', ipa: '/ˈɡreɪtəst/', viRead: 'grê-tịt-xt', vi: 'lớn nhất', cat: 'poly', example: 'Find the greatest coefficient.', exampleVi: 'Tìm hệ số lớn nhất.' },
  { term: 'ratio', ipa: '/ˈreɪʃoʊ/', viRead: 'rê-sô', vi: 'tỉ số', cat: 'poly', example: 'Compare the ratio of consecutive coefficients.', exampleVi: 'So sánh tỉ số của hai hệ số liên tiếp.' },
  { term: 'set', ipa: '/sɛt/', viRead: 'xét', vi: 'tập hợp', cat: 'set', example: 'A set with n elements.', exampleVi: 'Một tập hợp có n phần tử.' },
  { term: 'subset', ipa: '/ˈsʌbsɛt/', viRead: 'xấp-xét', vi: 'tập con', cat: 'set', example: 'Count the subsets with k elements.', exampleVi: 'Đếm số tập con có k phần tử.' },
  { term: 'element', ipa: '/ˈɛləmənt/', viRead: 'e-lờ-mần-t', vi: 'phần tử', cat: 'set', example: 'The set has five elements.', exampleVi: 'Tập hợp có năm phần tử.' },
  { term: 'empty set', ipa: '/ˈɛmpti sɛt/', viRead: 'em-ti xét', vi: 'tập rỗng', cat: 'set', example: 'The empty set is also a subset.', exampleVi: 'Tập rỗng cũng là một tập con.' },
  { term: 'even number', ipa: '/ˈivən ˈnʌmbər/', viRead: 'i-vần nâm-bơ', vi: 'số chẵn', cat: 'set', example: 'Subsets with an even number of elements.', exampleVi: 'Các tập con có số phần tử chẵn.' },
  { term: 'odd number', ipa: '/ɑd ˈnʌmbər/', viRead: 'át nâm-bơ', vi: 'số lẻ', cat: 'set', example: 'Subsets with an odd number of elements.', exampleVi: 'Các tập con có số phần tử lẻ.' },
  { term: 'sum', ipa: '/sʌm/', viRead: 'xâm', vi: 'tổng', cat: 'set', example: 'Evaluate the sum.', exampleVi: 'Tính tổng.' },
  { term: 'positive integer', ipa: '/ˈpɑzətɪv ˈɪntɪdʒər/', viRead: 'pa-zờ-tịv in-tì-giơ', vi: 'số nguyên dương', cat: 'set', example: 'Find the positive integer n.', exampleVi: 'Tìm số nguyên dương n.' },
  { term: 'find n', ipa: '/faɪnd ɛn/', viRead: 'phai-nd en', vi: 'tìm n', cat: 'set', example: 'Find n so that the sum equals sixty-four.', exampleVi: 'Tìm n để tổng bằng 64.' },
];

// ---------------------------------------------------------------------
// 4b. ĐỌC CÔNG THỨC BẰNG TIẾNG ANH (chỉ hiện khi bật English)
// ---------------------------------------------------------------------
export const FORMULA_READING = [
  { tex: r`(a + b)^n`, say: 'a plus b, to the power n', vi: '(a + b)ⁿ' },
  { tex: r`(a + b)^2 = a^2 + 2ab + b^2`, say: 'a plus b squared equals a squared plus two a b plus b squared', vi: '(a + b)² = a² + 2ab + b²' },
  { tex: r`C_n^k = \dfrac{n!}{k!\,(n - k)!}`, say: 'n choose k equals n factorial over k factorial times n minus k factorial', vi: 'C_n^k = n! / (k!(n − k)!)' },
  { tex: r`C_n^k = C_n^{n-k}`, say: 'n choose k equals n choose n minus k', vi: 'C_n^k = C_n^{n−k}' },
  { tex: r`C_{n-1}^{k-1} + C_{n-1}^k = C_n^k`, say: 'n minus one choose k minus one, plus n minus one choose k, equals n choose k', vi: 'C_{n−1}^{k−1} + C_{n−1}^k = C_n^k' },
  { tex: r`(a + b)^n = C_n^0a^n + C_n^1a^{n-1}b + \cdots + C_n^nb^n`, say: 'a plus b to the n equals n choose zero times a to the n, plus n choose one times a to the n minus one b, plus dot dot dot, plus n choose n times b to the n', vi: '(a + b)ⁿ = C_n^0 aⁿ + C_n^1 aⁿ⁻¹b + ... + C_n^n bⁿ' },
  { tex: r`T_{k+1} = C_n^ka^{n-k}b^k`, say: 'T sub k plus one equals n choose k times a to the n minus k times b to the k', vi: 'T_{k+1} = C_n^k a^{n−k} b^k' },
  { tex: r`C_n^0 + C_n^1 + \cdots + C_n^n = 2^n`, say: 'n choose zero plus n choose one plus dot dot dot plus n choose n equals two to the n', vi: 'C_n^0 + C_n^1 + ... + C_n^n = 2ⁿ' },
  { tex: r`C_n^{n-k}\,a^kb^{n-k}`, say: 'n choose n minus k, times a to the k times b to the n minus k', vi: 'C_n^{n−k} a^k b^{n−k}' },
  { tex: r`(3 - 2x)^5 = 243 - 810x + 1080x^2 - 720x^3 + 240x^4 - 32x^5`, say: 'three minus two x to the fifth equals two hundred forty-three minus eight hundred ten x plus one thousand eighty x squared minus seven hundred twenty x cubed plus two hundred forty x to the fourth minus thirty-two x to the fifth', vi: '(3 − 2x)⁵ = 243 − 810x + 1080x² − 720x³ + 240x⁴ − 32x⁵' },
];

// ---------------------------------------------------------------------
// 5. SGK TƯƠNG TÁC (Tab 3) – theo đúng thứ tự trang 32 → 37
//    pageEnd: bài kéo sang trang kế
//    hint: mỗi DÒNG là một bước gợi ý · solution: mỗi dòng là một bước/ý
//    teacherNote: ghi chú cho giáo viên – KHÔNG hiển thị cho học sinh
// ---------------------------------------------------------------------
export type SgkItem = {
  id: string; page: number; pageEnd?: number; sectionId: string;
  kind: 'khoi-dong' | 'hd' | 'vd' | 'lt' | 'vdung' | 'bt' | 'doc';
  level: Level; name: Bi; problem: Bi; hint: Bi; solution: Bi;
  plots?: Plot[]; teacherNote?: string;
};

export const SGK_ITEMS: SgkItem[] = [
  {
    id: 'mo-dau', page: 32, sectionId: 'muc-1', kind: 'khoi-dong', level: 'basic',
    name: T('Mở đầu – Tam giác các hệ số', 'Opening – The triangle of coefficients'),
    problem: T(
      r`Quan sát các khai triển nhị thức Newton sau:
$(a + b)^0 = 1$
$(a + b)^1 = 1a + 1b$
$(a + b)^2 = 1a^2 + 2ab + 1b^2$
$(a + b)^3 = 1a^3 + 3a^2b + 3ab^2 + 1b^3$
$(a + b)^4 = 1a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + 1b^4$
$(a + b)^5 = 1a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + 1b^5$
Các hệ số trong khai triển của $(a + b)^n$ tạo thành tam giác như ở hình. Có thể xác định được một hàng bất kì của tam giác này và do đó tính được các hệ số hay không?`,
      r`Observe the following binomial expansions:
$(a + b)^0 = 1$
$(a + b)^1 = 1a + 1b$
$(a + b)^2 = 1a^2 + 2ab + 1b^2$
$(a + b)^3 = 1a^3 + 3a^2b + 3ab^2 + 1b^3$
$(a + b)^4 = 1a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + 1b^4$
$(a + b)^5 = 1a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + 1b^5$
The coefficients in the expansion of $(a + b)^n$ form a triangle as in the figure. Can we determine any row of this triangle and therefore compute the coefficients?`
    ),
    hint: T(
      r`Viết riêng các hệ số của mỗi khai triển thành từng hàng: $1$; $1, 1$; $1, 2, 1$; …
Hãy tìm mối liên hệ giữa một số ở hàng dưới với các số ở hàng ngay trên nó (ví dụ $6$ ở hàng $4$ so với $3, 3$ ở hàng $3$).
Phép cộng nào cho số mới?`,
      r`Write the coefficients of each expansion as separate rows: $1$; $1, 1$; $1, 2, 1$; …
Look for a relation between a number in a lower row and the numbers directly above it (for example $6$ in row $4$ compared with $3, 3$ in row $3$).
Which addition gives the new number?`
    ),
    solution: T(
      r`Các hệ số xếp thành các hàng: $1$; $1\ 1$; $1\ 2\ 1$; $1\ 3\ 3\ 1$; $1\ 4\ 6\ 4\ 1$; $1\ 5\ 10\ 10\ 5\ 1$.
Mọi số (khác $1$) đều bằng tổng của hai số ở ngay phía trên nó (ví dụ $3 + 3 = 6$, $5 + 10 = 15$).
Vì vậy ta có thể xác định được hàng bất kì từ hàng ở ngay phía trên; đó là tam giác Pascal (HĐ2). Sau này ta còn có công thức trực tiếp cho từng hệ số: $C_n^k$ (công thức nhị thức Newton).`,
      r`The coefficients form rows: $1$; $1\ 1$; $1\ 2\ 1$; $1\ 3\ 3\ 1$; $1\ 4\ 6\ 4\ 1$; $1\ 5\ 10\ 10\ 5\ 1$.
Every number (other than $1$) equals the sum of the two numbers directly above it (for example $3 + 3 = 6$, $5 + 10 = 15$).
So any row can be determined from the row directly above; this is Pascal’s triangle (Activity 2). Later we also get a direct formula for each coefficient: $C_n^k$ (Newton’s binomial formula).`
    ),
  },
  {
    id: 'hd1', page: 32, sectionId: 'muc-1', kind: 'hd', level: 'basic',
    name: T('HĐ1 – Khai triển (a + b)ⁿ, n ∈ {1; 2; 3; 4; 5}', 'Activity 1 – Expanding (a + b)ⁿ, n ∈ {1; 2; 3; 4; 5}'),
    problem: T(
      r`Trong Bài 25 SGK Toán 10, ta đã biết:
$(a + b)^1 = a + b$
$(a + b)^2 = a^2 + 2ab + b^2$
$(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$
$(a + b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$
$(a + b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5$
Với $n \in \{1; 2; 3; 4; 5\}$, trong khai triển của mỗi nhị thức $(a + b)^n$:
a) Có bao nhiêu số hạng?
b) Tổng số mũ của $a$ và $b$ trong mỗi số hạng bằng bao nhiêu?
c) Số mũ của $a$ và $b$ thay đổi thế nào khi chuyển từ số hạng này đến số hạng tiếp theo, tính từ trái sang phải?`,
      r`In Lesson 25 of the Grade 10 textbook we already know:
$(a + b)^1 = a + b$
$(a + b)^2 = a^2 + 2ab + b^2$
$(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$
$(a + b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$
$(a + b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5$
For $n \in \{1; 2; 3; 4; 5\}$, in the expansion of each binomial $(a + b)^n$:
a) How many terms are there?
b) What is the sum of the exponents of $a$ and $b$ in each term?
c) How do the exponents of $a$ and $b$ change when moving from one term to the next, from left to right?`
    ),
    hint: T(
      r`a) Đếm số số hạng của từng khai triển rồi liên hệ với $n$ ($n = 1$ có $2$ số hạng, $n = 2$ có $3$ số hạng, …).
b) Cộng số mũ của $a$ và $b$ trong một số hạng, ví dụ $3a^2b$: $2 + 1$.
c) Nhìn $a^4, a^3b, a^2b^2, ab^3, b^4$: số mũ của $a$ và của $b$ đổi thế nào?`,
      r`a) Count the terms of each expansion and relate to $n$ ($n = 1$ has $2$ terms, $n = 2$ has $3$ terms, …).
b) Add the exponents of $a$ and $b$ in one term, for example $3a^2b$: $2 + 1$.
c) Look at $a^4, a^3b, a^2b^2, ab^3, b^4$: how do the exponents of $a$ and of $b$ change?`
    ),
    solution: T(
      r`a) Khai triển của $(a + b)^n$ có $n + 1$ số hạng (số hạng đầu tiên là $a^n$ và số hạng cuối cùng là $b^n$).
b) Tổng số mũ của $a$ và $b$ trong mỗi số hạng đều bằng $n$.
c) Số mũ của $a$ giảm $1$ đơn vị và số mũ của $b$ tăng $1$ đơn vị khi chuyển từ số hạng này đến số hạng tiếp theo, tính từ trái sang phải.
Từ những quan sát này ta có thể dự đoán, chẳng hạn: $(a + b)^6 = a^6 + {?}a^5b + {?}a^4b^2 + {?}a^3b^3 + {?}a^2b^4 + {?}ab^5 + b^6$, trong đó dấu “?” là các hệ số chưa biết cần xác định.`,
      r`a) The expansion of $(a + b)^n$ has $n + 1$ terms (the first term is $a^n$ and the last term is $b^n$).
b) The sum of the exponents of $a$ and $b$ in each term equals $n$.
c) The exponent of $a$ decreases by $1$ and the exponent of $b$ increases by $1$ when moving from one term to the next, from left to right.
From these observations we can conjecture, for example: $(a + b)^6 = a^6 + {?}a^5b + {?}a^4b^2 + {?}a^3b^3 + {?}a^2b^4 + {?}ab^5 + b^6$, where each “?” is an unknown coefficient to be determined.`
    ),
  },
  {
    id: 'hd2', page: 33, sectionId: 'muc-1', kind: 'hd', level: 'basic',
    name: T('HĐ2 – Tam giác Pascal', 'Activity 2 – Pascal’s triangle'),
    problem: T(
      r`Viết các hệ số của khai triển $(a + b)^n$ với một số giá trị đầu tiên của $n$ trong bảng tam giác sau đây, gọi là tam giác Pascal: hàng $(a + b)^0$ là $1$; hàng $(a + b)^1$ là $1\ 1$; hàng $(a + b)^2$ là $1\ 2\ 1$; hàng $(a + b)^3$ là $1\ 3\ 3\ 1$; hàng $(a + b)^4$ là $1\ 4\ 6\ 4\ 1$; hàng $(a + b)^5$ là $1\ 5\ 10\ 10\ 5\ 1$. Hãy cho biết quy luật tạo ra các số ở một hàng từ hàng ở ngay phía trên nó.`,
      r`Write the coefficients of the expansion of $(a + b)^n$ for the first few values of $n$ in the following triangular table, called Pascal’s triangle: row $(a + b)^0$ is $1$; row $(a + b)^1$ is $1\ 1$; row $(a + b)^2$ is $1\ 2\ 1$; row $(a + b)^3$ is $1\ 3\ 3\ 1$; row $(a + b)^4$ is $1\ 4\ 6\ 4\ 1$; row $(a + b)^5$ is $1\ 5\ 10\ 10\ 5\ 1$. State the rule that produces the numbers in a row from the row directly above it.`
    ),
    hint: T(
      r`Chọn một số không phải $1$ ở hàng $4$, ví dụ $6$; tìm hai số ngay phía trên nó ở hàng $3$.
Kiểm tra: $1 + 1 = 2$, $1 + 2 = 3$, $1 + 3 = 4$, $3 + 3 = 6$.
Phát biểu quy tắc cho mọi số khác $1$.`,
      r`Choose a number other than $1$ in row $4$, for example $6$; find the two numbers directly above it in row $3$.
Check: $1 + 1 = 2$, $1 + 2 = 3$, $1 + 3 = 4$, $3 + 3 = 6$.
State the rule for every number other than $1$.`
    ),
    solution: T(
      r`Hàng đầu quy ước gọi là hàng $0$. Hàng $n$ ứng với các hệ số trong khai triển nhị thức $(a + b)^n$.
Quy luật: trong tam giác Pascal, mọi số (khác $1$) đều là tổng của hai số ở ngay phía trên nó. Ví dụ $1 + 1 = 2$; $1 + 2 = 3$; $1 + 3 = 4$ và $3 + 3 = 6$.
Từ tính chất này ta có thể tìm bất kì hàng nào của tam giác Pascal từ hàng ở ngay phía trên nó. Chẳng hạn tìm hàng $6$ từ hàng $5$: $1 + 5 = 6$, $5 + 10 = 15$, $10 + 10 = 20$, nên hàng $6$ là $1, 6, 15, 20, 15, 6, 1$.`,
      r`The first row is by convention called row $0$. Row $n$ corresponds to the coefficients in the expansion of $(a + b)^n$.
The rule: in Pascal’s triangle, every number (other than $1$) is the sum of the two numbers directly above it. For example $1 + 1 = 2$; $1 + 2 = 3$; $1 + 3 = 4$ and $3 + 3 = 6$.
From this property we can find any row of Pascal’s triangle from the row directly above it. For example, row $6$ from row $5$: $1 + 5 = 6$, $5 + 10 = 15$, $10 + 10 = 20$, so row $6$ is $1, 6, 15, 20, 15, 6, 1$.`
    ),
  },
  {
    id: 'tim-hang', page: 33, sectionId: 'muc-1', kind: 'lt', level: 'basic',
    name: T('Câu hỏi – Hàng 7 và hàng 8', 'Question – Rows 7 and 8'),
    problem: T(r`Tìm các hàng $7$ và $8$ của tam giác Pascal.`, r`Find rows $7$ and $8$ of Pascal’s triangle.`),
    hint: T(
      r`Hàng $6$ là $1, 6, 15, 20, 15, 6, 1$.
Hàng $7$ có $8$ số: hai đầu là $1$, mỗi số ở giữa bằng tổng hai số ngay phía trên.
Làm tương tự từ hàng $7$ để được hàng $8$ ($9$ số).`,
      r`Row $6$ is $1, 6, 15, 20, 15, 6, 1$.
Row $7$ has $8$ numbers: both ends are $1$, each middle number is the sum of the two numbers directly above.
Do the same from row $7$ to get row $8$ ($9$ numbers).`
    ),
    solution: T(
      r`Hàng $6$: $1, 6, 15, 20, 15, 6, 1$.
Hàng $7$: $1$; $1 + 6 = 7$; $6 + 15 = 21$; $15 + 20 = 35$; $20 + 15 = 35$; $15 + 6 = 21$; $6 + 1 = 7$; $1$. Vậy hàng $7$ là $1, 7, 21, 35, 35, 21, 7, 1$.
Hàng $8$: $1$; $1 + 7 = 8$; $7 + 21 = 28$; $21 + 35 = 56$; $35 + 35 = 70$; $35 + 21 = 56$; $21 + 7 = 28$; $7 + 1 = 8$; $1$. Vậy hàng $8$ là $1, 8, 28, 56, 70, 56, 28, 8, 1$.`,
      r`Row $6$: $1, 6, 15, 20, 15, 6, 1$.
Row $7$: $1$; $1 + 6 = 7$; $6 + 15 = 21$; $15 + 20 = 35$; $20 + 15 = 35$; $15 + 6 = 21$; $6 + 1 = 7$; $1$. So row $7$ is $1, 7, 21, 35, 35, 21, 7, 1$.
Row $8$: $1$; $1 + 7 = 8$; $7 + 21 = 28$; $21 + 35 = 56$; $35 + 35 = 70$; $35 + 21 = 56$; $21 + 7 = 28$; $7 + 1 = 8$; $1$. So row $8$ is $1, 8, 28, 56, 70, 56, 28, 8, 1$.`
    ),
  },
  {
    id: 'vd1', page: 33, sectionId: 'muc-3', kind: 'vd', level: 'basic',
    name: T('Ví dụ 1 – Khai triển (a + b)⁶ bằng tam giác Pascal', 'Example 1 – Expanding (a + b)⁶ with Pascal’s triangle'),
    problem: T(r`Sử dụng tam giác Pascal viết khai triển của $(a + b)^6$.`, r`Use Pascal’s triangle to write the expansion of $(a + b)^6$.`),
    hint: T(
      r`Khai triển có dạng $a^6 + {?}a^5b + {?}a^4b^2 + {?}a^3b^3 + {?}a^2b^4 + {?}ab^5 + b^6$.
Các hệ số “?” chính là hàng $6$ của tam giác Pascal.`,
      r`The expansion has the form $a^6 + {?}a^5b + {?}a^4b^2 + {?}a^3b^3 + {?}a^2b^4 + {?}ab^5 + b^6$.
The coefficients “?” are exactly row $6$ of Pascal’s triangle.`
    ),
    solution: T(
      r`Khai triển của $(a + b)^6$ có dạng $(a + b)^6 = a^6 + {?}a^5b + {?}a^4b^2 + {?}a^3b^3 + {?}a^2b^4 + {?}ab^5 + b^6$.
Các hệ số trong khai triển này là các hệ số ở hàng $6$ của tam giác Pascal: $1, 6, 15, 20, 15, 6, 1$. Do đó ta có ngay $(a + b)^6 = a^6 + 6a^5b + 15a^4b^2 + 20a^3b^3 + 15a^2b^4 + 6ab^5 + b^6$.`,
      r`The expansion of $(a + b)^6$ has the form $(a + b)^6 = a^6 + {?}a^5b + {?}a^4b^2 + {?}a^3b^3 + {?}a^2b^4 + {?}ab^5 + b^6$.
The coefficients in this expansion are those in row $6$ of Pascal’s triangle: $1, 6, 15, 20, 15, 6, 1$. Hence $(a + b)^6 = a^6 + 6a^5b + 15a^4b^2 + 20a^3b^3 + 15a^2b^4 + 6ab^5 + b^6$.`
    ),
  },
  {
    id: 'vd2', page: 34, sectionId: 'muc-3', kind: 'vd', level: 'standard',
    name: T('Ví dụ 2 – Khai triển (3 − 2x)⁵', 'Example 2 – Expanding (3 − 2x)⁵'),
    problem: T(r`Sử dụng tam giác Pascal viết khai triển của $(3 - 2x)^5$.`, r`Use Pascal’s triangle to write the expansion of $(3 - 2x)^5$.`),
    hint: T(
      r`Viết khai triển của $(a + b)^5$ bằng hàng $5$ của tam giác Pascal, rồi thay $a = 3$, $b = -2x$.
Đặt $b = -2x$ trong ngoặc: $(-2x)^2 = 4x^2$, $(-2x)^3 = -8x^3$, ...
Tính từng số hạng rồi viết theo luỹ thừa tăng của $x$.`,
      r`Write the expansion of $(a + b)^5$ using row $5$ of Pascal’s triangle, then substitute $a = 3$, $b = -2x$.
Keep $b = -2x$ in parentheses: $(-2x)^2 = 4x^2$, $(-2x)^3 = -8x^3$, ...
Compute each term and write in increasing powers of $x$.`
    ),
    solution: T(
      r`Ta viết khai triển của $(a + b)^5$ rồi sau đó thay $a = 3$, $b = -2x$ vào khai triển nhận được.
Dựa vào hàng $5$ của tam giác Pascal, ta có $(a + b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5$.
Với $a = 3$, $b = -2x$, ta được $(3 - 2x)^5 = 3^5 + 5 \cdot 3^4(-2x) + 10 \cdot 3^3(-2x)^2 + 10 \cdot 3^2(-2x)^3 + 5 \cdot 3(-2x)^4 + (-2x)^5$
$= 243 - 810x + 1080x^2 - 720x^3 + 240x^4 - 32x^5$.`,
      r`We write the expansion of $(a + b)^5$ and then substitute $a = 3$, $b = -2x$ into the result.
Using row $5$ of Pascal’s triangle, $(a + b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5$.
With $a = 3$, $b = -2x$ we get $(3 - 2x)^5 = 3^5 + 5 \cdot 3^4(-2x) + 10 \cdot 3^3(-2x)^2 + 10 \cdot 3^2(-2x)^3 + 5 \cdot 3(-2x)^4 + (-2x)^5$
$= 243 - 810x + 1080x^2 - 720x^3 + 240x^4 - 32x^5$.`
    ),
  },
  {
    id: 'lt1', page: 34, sectionId: 'muc-3', kind: 'lt', level: 'basic',
    name: T('Luyện tập 1', 'Practice 1'),
    problem: T(
      r`a) Sử dụng tam giác Pascal viết khai triển của $(a + b)^7$.
b) Sử dụng tam giác Pascal viết khai triển của $(2x - 1)^4$.`,
      r`a) Use Pascal’s triangle to write the expansion of $(a + b)^7$.
b) Use Pascal’s triangle to write the expansion of $(2x - 1)^4$.`
    ),
    hint: T(
      r`a) Dùng hàng $7$ vừa tìm: $1, 7, 21, 35, 35, 21, 7, 1$.
b) Dùng hàng $4$: $1, 4, 6, 4, 1$ với $a = 2x$, $b = -1$.
Chú ý dấu: các luỹ thừa lẻ của $-1$ cho dấu trừ.`,
      r`a) Use row $7$ just found: $1, 7, 21, 35, 35, 21, 7, 1$.
b) Use row $4$: $1, 4, 6, 4, 1$ with $a = 2x$, $b = -1$.
Watch the signs: odd powers of $-1$ give a minus sign.`
    ),
    solution: T(
      r`a) Hàng $7$ của tam giác Pascal là $1, 7, 21, 35, 35, 21, 7, 1$ nên $(a + b)^7 = a^7 + 7a^6b + 21a^5b^2 + 35a^4b^3 + 35a^3b^4 + 21a^2b^5 + 7ab^6 + b^7$.
b) Hàng $4$ là $1, 4, 6, 4, 1$ nên $(a + b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$. Thay $a = 2x$, $b = -1$: $(2x - 1)^4 = (2x)^4 + 4(2x)^3(-1) + 6(2x)^2(-1)^2 + 4(2x)(-1)^3 + (-1)^4 = 16x^4 - 32x^3 + 24x^2 - 8x + 1$.`,
      r`a) Row $7$ of Pascal’s triangle is $1, 7, 21, 35, 35, 21, 7, 1$, so $(a + b)^7 = a^7 + 7a^6b + 21a^5b^2 + 35a^4b^3 + 35a^3b^4 + 21a^2b^5 + 7ab^6 + b^7$.
b) Row $4$ is $1, 4, 6, 4, 1$, so $(a + b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$. Substituting $a = 2x$, $b = -1$: $(2x - 1)^4 = (2x)^4 + 4(2x)^3(-1) + 6(2x)^2(-1)^2 + 4(2x)(-1)^3 + (-1)^4 = 16x^4 - 32x^3 + 24x^2 - 8x + 1$.`
    ),
  },
  {
    id: 'hd3', page: 34, sectionId: 'muc-2', kind: 'hd', level: 'standard',
    name: T('HĐ3 – Tính chất của các số C_n^k', 'Activity 3 – Properties of the numbers C_n^k'),
    problem: T(
      r`a) Quan sát ba dòng đầu, hoàn thành tiếp hai dòng cuối theo mẫu:
$(a + b)^1 = a + b = C_1^0a + C_1^1b$
$(a + b)^2 = a^2 + 2ab + b^2 = C_2^0a^2 + C_2^1ab + C_2^2b^2$
$(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3 = C_3^0a^3 + C_3^1a^2b + C_3^2ab^2 + C_3^3b^3$
$(a + b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4 = \dots$
$(a + b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5 = \dots$
Nhận xét rằng các hệ số khai triển của hai số hạng cách đều số hạng đầu và số hạng cuối luôn bằng nhau. Hãy so sánh, chẳng hạn, $C_4^1$ và $C_4^3$, $C_5^2$ và $C_5^3$. Từ đó hãy dự đoán hệ thức giữa $C_n^k$ và $C_n^{n-k}$ ($0 \le k \le n$).
b) Dựa vào kết quả của HĐ3a, ta có thể viết những hàng đầu của tam giác Pascal dưới dạng: hàng $0$: $C_0^0$; hàng $1$: $C_1^0, C_1^1$; hàng $2$: $C_2^0, C_2^1, C_2^2$; hàng $3$: $C_3^0, \dots, C_3^3$; hàng $4$: $C_4^0, \dots, C_4^4$; hàng $5$: $C_5^0, \dots, C_5^5$. Từ tính chất của tam giác Pascal, hãy so sánh $C_1^0 + C_1^1$ và $C_2^1$, $C_2^0 + C_2^1$ và $C_3^1$, ... Từ đó hãy dự đoán hệ thức giữa $C_{n-1}^{k-1} + C_{n-1}^k$ và $C_n^k$.`,
      r`a) Observe the first three lines and complete the last two lines following the pattern:
$(a + b)^1 = a + b = C_1^0a + C_1^1b$
$(a + b)^2 = a^2 + 2ab + b^2 = C_2^0a^2 + C_2^1ab + C_2^2b^2$
$(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3 = C_3^0a^3 + C_3^1a^2b + C_3^2ab^2 + C_3^3b^3$
$(a + b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4 = \dots$
$(a + b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5 = \dots$
Note that the coefficients of two terms equally distant from the first and last terms are always equal. Compare, for example, $C_4^1$ and $C_4^3$, $C_5^2$ and $C_5^3$. Hence conjecture a relation between $C_n^k$ and $C_n^{n-k}$ ($0 \le k \le n$).
b) Using the result of Activity 3a, the first rows of Pascal’s triangle can be written as: row $0$: $C_0^0$; row $1$: $C_1^0, C_1^1$; row $2$: $C_2^0, C_2^1, C_2^2$; row $3$: $C_3^0, \dots, C_3^3$; row $4$: $C_4^0, \dots, C_4^4$; row $5$: $C_5^0, \dots, C_5^5$. From the property of Pascal’s triangle, compare $C_1^0 + C_1^1$ and $C_2^1$, $C_2^0 + C_2^1$ and $C_3^1$, ... Hence conjecture a relation between $C_{n-1}^{k-1} + C_{n-1}^k$ and $C_n^k$.`
    ),
    hint: T(
      r`a) So sánh hệ số của $a^4, a^3b, a^2b^2, ab^3, b^4$ với $C_4^0, C_4^1, C_4^2, C_4^3, C_4^4$.
a) $C_4^1 = 4$ và $C_4^3 = 4$; $C_5^2 = 10$ và $C_5^3 = 10$: hai chỉ số dưới cộng lại bằng bao nhiêu?
b) $C_1^0 + C_1^1 = 1 + 1 = 2$ so với $C_2^1 = 2$; $C_2^0 + C_2^1 = 1 + 2$ so với $C_3^1$.`,
      r`a) Compare the coefficients of $a^4, a^3b, a^2b^2, ab^3, b^4$ with $C_4^0, C_4^1, C_4^2, C_4^3, C_4^4$.
a) $C_4^1 = 4$ and $C_4^3 = 4$; $C_5^2 = 10$ and $C_5^3 = 10$: what do the two upper indices add up to?
b) $C_1^0 + C_1^1 = 1 + 1 = 2$ compared with $C_2^1 = 2$; $C_2^0 + C_2^1 = 1 + 2$ compared with $C_3^1$.`
    ),
    solution: T(
      r`a) $(a + b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4 = C_4^0a^4 + C_4^1a^3b + C_4^2a^2b^2 + C_4^3ab^3 + C_4^4b^4$.
$(a + b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5 = C_5^0a^5 + C_5^1a^4b + C_5^2a^3b^2 + C_5^3a^2b^3 + C_5^4ab^4 + C_5^5b^5$.
Ta thấy $C_4^1 = 4 = C_4^3$ và $C_5^2 = 10 = C_5^3$. Dự đoán: $C_n^k = C_n^{n-k}$ ($0 \le k \le n$).
b) $C_1^0 + C_1^1 = 2 = C_2^1$; $C_2^0 + C_2^1 = 3 = C_3^1$; $C_2^1 + C_2^2 = 3 = C_3^2$; ... Dự đoán: $C_{n-1}^{k-1} + C_{n-1}^k = C_n^k$ ($1 \le k \le n$).
Hai hệ thức này được viết thành tính chất ở khung tiếp theo (tính chất đối xứng và hệ thức Pascal).`,
      r`a) $(a + b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4 = C_4^0a^4 + C_4^1a^3b + C_4^2a^2b^2 + C_4^3ab^3 + C_4^4b^4$.
$(a + b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5 = C_5^0a^5 + C_5^1a^4b + C_5^2a^3b^2 + C_5^3a^2b^3 + C_5^4ab^4 + C_5^5b^5$.
We see $C_4^1 = 4 = C_4^3$ and $C_5^2 = 10 = C_5^3$. Conjecture: $C_n^k = C_n^{n-k}$ ($0 \le k \le n$).
b) $C_1^0 + C_1^1 = 2 = C_2^1$; $C_2^0 + C_2^1 = 3 = C_3^1$; $C_2^1 + C_2^2 = 3 = C_3^2$; ... Conjecture: $C_{n-1}^{k-1} + C_{n-1}^k = C_n^k$ ($1 \le k \le n$).
These two relations are stated as the properties in the next box (symmetry property and Pascal’s identity).`
    ),
  },
  {
    id: 'cm-tinh-chat', page: 35, sectionId: 'muc-2', kind: 'lt', level: 'standard',
    name: T('Câu hỏi – Chứng minh hai tính chất của C_n^k', 'Question – Proving the two properties of C_n^k'),
    problem: T(
      r`Tính chất của các số $C_n^k$: $C_n^k = C_n^{n-k}$ ($0 \le k \le n$) (Tính chất đối xứng); $C_{n-1}^{k-1} + C_{n-1}^k = C_n^k$ ($1 \le k \le n$) (Hệ thức Pascal). Hãy chứng minh các công thức trên bằng cách sử dụng công thức tính số các tổ hợp.`,
      r`Properties of the numbers $C_n^k$: $C_n^k = C_n^{n-k}$ ($0 \le k \le n$) (Symmetry property); $C_{n-1}^{k-1} + C_{n-1}^k = C_n^k$ ($1 \le k \le n$) (Pascal’s identity). Prove the formulas above using the formula for the number of combinations.`
    ),
    hint: T(
      r`Công thức: $C_n^k = \dfrac{n!}{k!\,(n - k)!}$.
Đối xứng: thay $k$ bằng $n - k$ và để ý $n - (n - k) = k$.
Hệ thức Pascal: viết $C_{n-1}^{k-1} = \dfrac{(n - 1)!}{(k - 1)!\,(n - k)!}$ và $C_{n-1}^k = \dfrac{(n - 1)!}{k!\,(n - 1 - k)!}$; quy đồng với mẫu $k!\,(n - k)!$.`,
      r`Formula: $C_n^k = \dfrac{n!}{k!\,(n - k)!}$.
Symmetry: replace $k$ by $n - k$ and note $n - (n - k) = k$.
Pascal’s identity: write $C_{n-1}^{k-1} = \dfrac{(n - 1)!}{(k - 1)!\,(n - k)!}$ and $C_{n-1}^k = \dfrac{(n - 1)!}{k!\,(n - 1 - k)!}$; use the common denominator $k!\,(n - k)!$.`
    ),
    solution: T(
      r`Sử dụng $C_n^k = \dfrac{n!}{k!\,(n - k)!}$.
• Tính chất đối xứng: $C_n^{n-k} = \dfrac{n!}{(n - k)!\,[n - (n - k)]!} = \dfrac{n!}{(n - k)!\,k!} = C_n^k$.
• Hệ thức Pascal ($1 \le k \le n$): $C_{n-1}^{k-1} + C_{n-1}^k = \dfrac{(n - 1)!}{(k - 1)!\,(n - k)!} + \dfrac{(n - 1)!}{k!\,(n - 1 - k)!}$. Quy đồng mẫu thành $k!\,(n - k)!$ (nhân tử và mẫu của phân thức thứ nhất với $k$ và của phân thức thứ hai với $n - k$): $= \dfrac{(n - 1)!\,k + (n - 1)!\,(n - k)}{k!\,(n - k)!} = \dfrac{(n - 1)!\,n}{k!\,(n - k)!} = \dfrac{n!}{k!\,(n - k)!} = C_n^k$.`,
      r`Use $C_n^k = \dfrac{n!}{k!\,(n - k)!}$.
• Symmetry property: $C_n^{n-k} = \dfrac{n!}{(n - k)!\,[n - (n - k)]!} = \dfrac{n!}{(n - k)!\,k!} = C_n^k$.
• Pascal’s identity ($1 \le k \le n$): $C_{n-1}^{k-1} + C_{n-1}^k = \dfrac{(n - 1)!}{(k - 1)!\,(n - k)!} + \dfrac{(n - 1)!}{k!\,(n - 1 - k)!}$. Use the common denominator $k!\,(n - k)!$ (multiply numerator and denominator of the first fraction by $k$ and of the second by $n - k$): $= \dfrac{(n - 1)!\,k + (n - 1)!\,(n - k)}{k!\,(n - k)!} = \dfrac{(n - 1)!\,n}{k!\,(n - k)!} = \dfrac{n!}{k!\,(n - k)!} = C_n^k$.`
    ),
  },
  {
    id: 'hd4', page: 35, sectionId: 'muc-3', kind: 'hd', level: 'standard',
    name: T('HĐ4 – Công thức nhị thức Newton', 'Activity 4 – Newton’s binomial formula'),
    problem: T(
      r`Quan sát khai triển nhị thức của $(a + b)^n$ với $n \in \{1; 2; 3; 4; 5\}$ ở HĐ3, hãy dự đoán công thức khai triển trong trường hợp tổng quát. Sau đó chứng minh công thức dự đoán bằng quy nạp.`,
      r`Observe the binomial expansion of $(a + b)^n$ for $n \in \{1; 2; 3; 4; 5\}$ in Activity 3 and conjecture the expansion formula in the general case. Then prove the conjectured formula by induction.`
    ),
    hint: T(
      r`Ở HĐ3, các hệ số là $C_n^0, C_n^1, \dots, C_n^n$ còn luỹ thừa của $a$ giảm dần từ $n$ về $0$, luỹ thừa của $b$ tăng dần từ $0$ lên $n$.
Chứng minh quy nạp: Bước 1 cho $n = 1$.
Bước 2: viết $(a + b)^{m+1} = (a + b)^m(a + b)$, nhân khai triển của $(a + b)^m$ lần lượt với $a$ và với $b$ rồi gom các số hạng cùng luỹ thừa.
Dùng $C_m^k + C_m^{k-1} = C_{m+1}^k$.`,
      r`In Activity 3, the coefficients are $C_n^0, C_n^1, \dots, C_n^n$, the power of $a$ decreases from $n$ to $0$ and the power of $b$ increases from $0$ to $n$.
Induction proof: Step 1 for $n = 1$.
Step 2: write $(a + b)^{m+1} = (a + b)^m(a + b)$, multiply the expansion of $(a + b)^m$ by $a$ and by $b$ in turn, and collect terms with the same powers.
Use $C_m^k + C_m^{k-1} = C_{m+1}^k$.`
    ),
    solution: T(
      r`Dự đoán (công thức nhị thức Newton): $(a + b)^n = C_n^0a^n + C_n^1a^{n-1}b + \cdots + C_n^{n-1}ab^{n-1} + C_n^nb^n$. (1)
Chứng minh. Ta chứng minh (1) bằng quy nạp theo $n$.
• Khi $n = 1$, ta có $(a + b)^1 = a + b = C_1^0a + C_1^1b$. Vậy công thức (1) đúng khi $n = 1$.
• Giả sử (1) đúng với $n = m$, tức là ta có $(a + b)^m = C_m^0a^m + C_m^1a^{m-1}b + \cdots + C_m^{m-1}ab^{m-1} + C_m^mb^m$.
Ta sẽ chứng minh (1) cũng đúng khi $n = m + 1$, tức là $(a + b)^{m+1} = C_{m+1}^0a^{m+1} + C_{m+1}^1a^mb + \cdots + C_{m+1}^mab^m + C_{m+1}^{m+1}b^{m+1}$. (2)
Thật vậy, ta có $(a + b)^{m+1} = (a + b)^m(a + b)$. Nhân khai triển của $(a + b)^m$ với $a$ và với $b$ rồi cộng lại: $(a + b)^{m+1} = C_m^0a^{m+1} + (C_m^1 + C_m^0)a^mb + \cdots + (C_m^k + C_m^{k-1})a^{m+1-k}b^k + \cdots + (C_m^m + C_m^{m-1})ab^m + C_m^mb^{m+1}$.
Vì $C_m^0 = 1 = C_{m+1}^0$, $C_m^m = 1 = C_{m+1}^{m+1}$, $C_m^k + C_m^{k-1} = C_{m+1}^k$ nên ta có (2).
Vậy công thức nhị thức Newton là đúng với mọi số nguyên dương $n$.
Chú ý: Số hạng thứ $(k + 1)$ trong khai triển của $(a + b)^n$ thành dạng (1) là $T_{k+1} = C_n^ka^{n-k}b^k$.`,
      r`Conjecture (Newton’s binomial formula): $(a + b)^n = C_n^0a^n + C_n^1a^{n-1}b + \cdots + C_n^{n-1}ab^{n-1} + C_n^nb^n$. (1)
Proof. We prove (1) by induction on $n$.
• For $n = 1$ we have $(a + b)^1 = a + b = C_1^0a + C_1^1b$. So (1) holds for $n = 1$.
• Assume (1) holds for $n = m$, i.e. $(a + b)^m = C_m^0a^m + C_m^1a^{m-1}b + \cdots + C_m^{m-1}ab^{m-1} + C_m^mb^m$.
We prove (1) also holds for $n = m + 1$, i.e. $(a + b)^{m+1} = C_{m+1}^0a^{m+1} + C_{m+1}^1a^mb + \cdots + C_{m+1}^mab^m + C_{m+1}^{m+1}b^{m+1}$. (2)
Indeed, $(a + b)^{m+1} = (a + b)^m(a + b)$. Multiply the expansion of $(a + b)^m$ by $a$ and by $b$ and add: $(a + b)^{m+1} = C_m^0a^{m+1} + (C_m^1 + C_m^0)a^mb + \cdots + (C_m^k + C_m^{k-1})a^{m+1-k}b^k + \cdots + (C_m^m + C_m^{m-1})ab^m + C_m^mb^{m+1}$.
Since $C_m^0 = 1 = C_{m+1}^0$, $C_m^m = 1 = C_{m+1}^{m+1}$ and $C_m^k + C_m^{k-1} = C_{m+1}^k$, we get (2).
So Newton’s binomial formula is true for every positive integer $n$.
Note: The $(k + 1)$-th term in the expansion of $(a + b)^n$ in form (1) is $T_{k+1} = C_n^ka^{n-k}b^k$.`
    ),
  },
  {
    id: 'vd3', page: 35, sectionId: 'muc-3', kind: 'vd', level: 'basic',
    name: T('Ví dụ 3 – Khai triển (a + b)⁶ bằng công thức', 'Example 3 – Expanding (a + b)⁶ with the formula'),
    problem: T(r`Viết khai triển nhị thức Newton $(a + b)^6$.`, r`Write the binomial expansion of $(a + b)^6$.`),
    hint: T(
      r`Dùng (1) với $n = 6$: các hệ số là $C_6^0, C_6^1, \dots, C_6^6$.
Tính $C_6^0 = 1$, $C_6^1 = 6$, $C_6^2 = 15$, $C_6^3 = 20$; các hệ số còn lại suy ra bằng tính đối xứng.`,
      r`Use (1) with $n = 6$: the coefficients are $C_6^0, C_6^1, \dots, C_6^6$.
Compute $C_6^0 = 1$, $C_6^1 = 6$, $C_6^2 = 15$, $C_6^3 = 20$; the rest follow by symmetry.`
    ),
    solution: T(
      r`Ta có $(a + b)^6 = C_6^0a^6 + C_6^1a^5b + C_6^2a^4b^2 + C_6^3a^3b^3 + C_6^4a^2b^4 + C_6^5ab^5 + C_6^6b^6$
$= a^6 + 6a^5b + 15a^4b^2 + 20a^3b^3 + 15a^2b^4 + 6ab^5 + b^6$.
Như vậy, ta tìm lại được kết quả của Ví dụ 1, nhưng bằng phương pháp khác.
Chú ý. Vì $C_6^k = C_6^{6-k}$ ($0 \le k \le 6$) nên ta chỉ cần tính $C_6^0, C_6^1, C_6^2, C_6^3$ và dùng tính chất này để suy ra $C_6^4, C_6^5, C_6^6$.`,
      r`We have $(a + b)^6 = C_6^0a^6 + C_6^1a^5b + C_6^2a^4b^2 + C_6^3a^3b^3 + C_6^4a^2b^4 + C_6^5ab^5 + C_6^6b^6$
$= a^6 + 6a^5b + 15a^4b^2 + 20a^3b^3 + 15a^2b^4 + 6ab^5 + b^6$.
So we recover the result of Example 1, but by a different method.
Note. Since $C_6^k = C_6^{6-k}$ ($0 \le k \le 6$) we only need to compute $C_6^0, C_6^1, C_6^2, C_6^3$ and use this property to deduce $C_6^4, C_6^5, C_6^6$.`
    ),
  },
  {
    id: 'vd4', page: 36, sectionId: 'muc-3', kind: 'vd', level: 'standard',
    name: T('Ví dụ 4 – Khai triển (3x − 2)⁴', 'Example 4 – Expanding (3x − 2)⁴'),
    problem: T(r`Khai triển biểu thức $(3x - 2)^4$.`, r`Expand the expression $(3x - 2)^4$.`),
    hint: T(
      r`Theo công thức nhị thức Newton với $a = 3x$, $b = -2$, $n = 4$: $T_{k+1} = C_4^k(3x)^{4-k}(-2)^k$.
Hệ số tổ hợp: $C_4^0 = 1$, $C_4^1 = 4$, $C_4^2 = 6$, $C_4^3 = 4$, $C_4^4 = 1$.
Tính từng số hạng, chú ý dấu của $(-2)^k$.`,
      r`By Newton’s binomial formula with $a = 3x$, $b = -2$, $n = 4$: $T_{k+1} = C_4^k(3x)^{4-k}(-2)^k$.
Binomial coefficients: $C_4^0 = 1$, $C_4^1 = 4$, $C_4^2 = 6$, $C_4^3 = 4$, $C_4^4 = 1$.
Compute each term, watching the sign of $(-2)^k$.`
    ),
    solution: T(
      r`Theo công thức nhị thức Newton, ta có $(3x - 2)^4 = C_4^0(3x)^4 + C_4^1(3x)^3(-2) + C_4^2(3x)^2(-2)^2 + C_4^3(3x)(-2)^3 + C_4^4(-2)^4$
$= 81x^4 - 216x^3 + 216x^2 - 96x + 16$.
(Chi tiết: $4 \cdot 27x^3 \cdot (-2) = -216x^3$; $6 \cdot 9x^2 \cdot 4 = 216x^2$; $4 \cdot 3x \cdot (-8) = -96x$; $(-2)^4 = 16$.)`,
      r`By Newton’s binomial formula, $(3x - 2)^4 = C_4^0(3x)^4 + C_4^1(3x)^3(-2) + C_4^2(3x)^2(-2)^2 + C_4^3(3x)(-2)^3 + C_4^4(-2)^4$
$= 81x^4 - 216x^3 + 216x^2 - 96x + 16$.
(Details: $4 \cdot 27x^3 \cdot (-2) = -216x^3$; $6 \cdot 9x^2 \cdot 4 = 216x^2$; $4 \cdot 3x \cdot (-8) = -96x$; $(-2)^4 = 16$.)`
    ),
  },
  {
    id: 'lt2', page: 36, sectionId: 'muc-3', kind: 'lt', level: 'standard',
    name: T('Luyện tập 2', 'Practice 2'),
    problem: T(r`Khai triển $(x - 2y)^6$.`, r`Expand $(x - 2y)^6$.`),
    hint: T(
      r`Dùng $a = x$, $b = -2y$, $n = 6$ và các hệ số $1, 6, 15, 20, 15, 6, 1$.
Số hạng thứ $k + 1$ là $C_6^kx^{6-k}(-2y)^k$.
Tính $(-2)^k$ lần lượt: $1, -2, 4, -8, 16, -32, 64$.`,
      r`Use $a = x$, $b = -2y$, $n = 6$ and the coefficients $1, 6, 15, 20, 15, 6, 1$.
The $(k + 1)$-th term is $C_6^kx^{6-k}(-2y)^k$.
Compute $(-2)^k$ in turn: $1, -2, 4, -8, 16, -32, 64$.`
    ),
    solution: T(
      r`$(x - 2y)^6 = C_6^0x^6 + C_6^1x^5(-2y) + C_6^2x^4(-2y)^2 + C_6^3x^3(-2y)^3 + C_6^4x^2(-2y)^4 + C_6^5x(-2y)^5 + C_6^6(-2y)^6$
$= x^6 - 12x^5y + 60x^4y^2 - 160x^3y^3 + 240x^2y^4 - 192xy^5 + 64y^6$.
(Chi tiết: $6 \cdot (-2) = -12$; $15 \cdot 4 = 60$; $20 \cdot (-8) = -160$; $15 \cdot 16 = 240$; $6 \cdot (-32) = -192$; $64$.)`,
      r`$(x - 2y)^6 = C_6^0x^6 + C_6^1x^5(-2y) + C_6^2x^4(-2y)^2 + C_6^3x^3(-2y)^3 + C_6^4x^2(-2y)^4 + C_6^5x(-2y)^5 + C_6^6(-2y)^6$
$= x^6 - 12x^5y + 60x^4y^2 - 160x^3y^3 + 240x^2y^4 - 192xy^5 + 64y^6$.
(Details: $6 \cdot (-2) = -12$; $15 \cdot 4 = 60$; $20 \cdot (-8) = -160$; $15 \cdot 16 = 240$; $6 \cdot (-32) = -192$; $64$.)`
    ),
  },
  {
    id: 'vd5', page: 36, sectionId: 'muc-4', kind: 'vd', level: 'standard',
    name: T('Ví dụ 5 – Hệ số của x⁴ trong (x + 2)¹⁰', 'Example 5 – The coefficient of x⁴ in (x + 2)¹⁰'),
    problem: T(
      r`Số hạng chứa $x^k$ trong khai triển của $(ax + b)^n$ là $C_n^{n-k}(ax)^kb^{n-k}$ hay $C_n^{n-k}a^kb^{n-k}x^k$. Do đó, hệ số của $x^k$ trong khai triển của $(ax + b)^n$ là $C_n^{n-k}a^kb^{n-k}$.
Tìm hệ số của $x^4$ trong khai triển của $(x + 2)^{10}$.`,
      r`The term containing $x^k$ in the expansion of $(ax + b)^n$ is $C_n^{n-k}(ax)^kb^{n-k}$, i.e. $C_n^{n-k}a^kb^{n-k}x^k$. Hence the coefficient of $x^k$ in the expansion of $(ax + b)^n$ is $C_n^{n-k}a^kb^{n-k}$.
Find the coefficient of $x^4$ in the expansion of $(x + 2)^{10}$.`
    ),
    hint: T(
      r`Ở đây $a = 1$, $b = 2$, $n = 10$, $k = 4$.
Số hạng chứa $x^k$ là $C_{10}^{10-k}x^k2^{10-k}$.
Với $k = 4$ ta có $C_{10}^6x^42^6$; tính $C_{10}^6 = C_{10}^4 = 210$ và $2^6 = 64$.`,
      r`Here $a = 1$, $b = 2$, $n = 10$, $k = 4$.
The term containing $x^k$ is $C_{10}^{10-k}x^k2^{10-k}$.
For $k = 4$ we get $C_{10}^6x^42^6$; compute $C_{10}^6 = C_{10}^4 = 210$ and $2^6 = 64$.`
    ),
    solution: T(
      r`Số hạng chứa $x^k$ trong khai triển của $(x + 2)^{10}$ là $C_{10}^{10-k}x^k2^{10-k}$.
Số hạng chứa $x^4$ ứng với $k = 4$, tức là số hạng $C_{10}^6x^42^6$ hay $13\,440x^4$ (vì $C_{10}^6 = 210$ và $210 \cdot 64 = 13\,440$).
Vậy hệ số của $x^4$ trong khai triển của $(x + 2)^{10}$ là $13\,440$.`,
      r`The term containing $x^k$ in the expansion of $(x + 2)^{10}$ is $C_{10}^{10-k}x^k2^{10-k}$.
The term containing $x^4$ corresponds to $k = 4$, i.e. the term $C_{10}^6x^42^6$, which is $13{,}440x^4$ (since $C_{10}^6 = 210$ and $210 \cdot 64 = 13{,}440$).
So the coefficient of $x^4$ in the expansion of $(x + 2)^{10}$ is $13{,}440$.`
    ),
  },
  {
    id: 'lt3', page: 36, sectionId: 'muc-4', kind: 'lt', level: 'standard',
    name: T('Luyện tập 3', 'Practice 3'),
    problem: T(r`Tìm hệ số của $x^7$ trong khai triển thành đa thức của $(2 - 3x)^{10}$.`, r`Find the coefficient of $x^7$ in the expansion as a polynomial of $(2 - 3x)^{10}$.`),
    hint: T(
      r`Viết $(2 - 3x)^{10} = (-3x + 2)^{10}$ nên $a = -3$, $b = 2$, $n = 10$, $k = 7$.
Hệ số của $x^7$ là $C_{10}^{10-7}\,a^7b^{3} = C_{10}^3(-3)^72^3$.
$C_{10}^3 = 120$, $(-3)^7 = -2187$, $2^3 = 8$.`,
      r`Write $(2 - 3x)^{10} = (-3x + 2)^{10}$, so $a = -3$, $b = 2$, $n = 10$, $k = 7$.
The coefficient of $x^7$ is $C_{10}^{10-7}\,a^7b^{3} = C_{10}^3(-3)^72^3$.
$C_{10}^3 = 120$, $(-3)^7 = -2187$, $2^3 = 8$.`
    ),
    solution: T(
      r`Ta có $(2 - 3x)^{10} = (-3x + 2)^{10}$ với $a = -3$, $b = 2$, $n = 10$.
Số hạng chứa $x^7$ là $C_{10}^{3}(-3x)^72^{3}$, nên hệ số của $x^7$ là $C_{10}^3 \cdot (-3)^7 \cdot 2^3 = 120 \cdot (-2187) \cdot 8 = -2\,099\,520$.
Vậy hệ số của $x^7$ là $-2\,099\,520$.`,
      r`We have $(2 - 3x)^{10} = (-3x + 2)^{10}$ with $a = -3$, $b = 2$, $n = 10$.
The term containing $x^7$ is $C_{10}^{3}(-3x)^72^{3}$, so the coefficient of $x^7$ is $C_{10}^3 \cdot (-3)^7 \cdot 2^3 = 120 \cdot (-2187) \cdot 8 = -2{,}099{,}520$.
So the coefficient of $x^7$ is $-2{,}099{,}520$.`
    ),
  },
  {
    id: 'vd6', page: 36, sectionId: 'muc-4', kind: 'vd', level: 'standard',
    name: T('Ví dụ 6 – Tìm n từ một tổng tổ hợp', 'Example 6 – Finding n from a sum of combinations'),
    problem: T(
      r`Tìm số nguyên dương $n$ thoả mãn $C_n^03^n + C_n^13^{n-1} + \cdots + C_n^{n-1}3 + C_n^n = 64$.`,
      r`Find the positive integer $n$ satisfying $C_n^03^n + C_n^13^{n-1} + \cdots + C_n^{n-1}3 + C_n^n = 64$.`
    ),
    hint: T(
      r`Vế trái chứa các luỹ thừa của $3$ nên hãy khai triển $(x + 3)^n$ theo công thức nhị thức Newton.
Cho $x = 1$ để vế phải của khai triển trùng với vế trái của đẳng thức đề bài.
Khi đó $4^n = 64 = 4^3$.`,
      r`The left side contains powers of $3$, so expand $(x + 3)^n$ with Newton’s binomial formula.
Set $x = 1$ so that the right side of the expansion matches the left side of the given equality.
Then $4^n = 64 = 4^3$.`
    ),
    solution: T(
      r`Nhận thấy vế trái của đẳng thức trên có chứa các luỹ thừa của $3$ nên áp dụng khai triển nhị thức Newton cho $(x + 3)^n$ ta được $(x + 3)^n = C_n^03^n + C_n^13^{n-1}x + \cdots + C_n^{n-1}3x^{n-1} + C_n^nx^n$.
Cho $x = 1$ ta được $4^n = (1 + 3)^n = C_n^03^n + C_n^13^{n-1} + \cdots + C_n^{n-1}3 + C_n^n = 64 = 4^3$.
Vậy số nguyên dương cần tìm là $n = 3$.`,
      r`We notice that the left side contains powers of $3$, so we apply Newton’s binomial expansion to $(x + 3)^n$ and get $(x + 3)^n = C_n^03^n + C_n^13^{n-1}x + \cdots + C_n^{n-1}3x^{n-1} + C_n^nx^n$.
Setting $x = 1$ gives $4^n = (1 + 3)^n = C_n^03^n + C_n^13^{n-1} + \cdots + C_n^{n-1}3 + C_n^n = 64 = 4^3$.
So the required positive integer is $n = 3$.`
    ),
  },
  {
    id: 'vandung', page: 36, sectionId: 'muc-5', kind: 'vdung', level: 'standard',
    name: T('Vận dụng – Số các tập con của tập hợp có n phần tử', 'Application – The number of subsets of an n-element set'),
    problem: T(
      r`a) Viết khai triển nhị thức Newton của $(1 + x)^n$.
b) Cho $x = 1$ trong khai triển ở câu a), viết đẳng thức nhận được. Giải thích ý nghĩa của đẳng thức này với lưu ý rằng $C_n^k$ ($0 \le k \le n$) chính là số tập con gồm $k$ phần tử của một tập hợp có $n$ phần tử.
c) Tương tự, cho $x = -1$ trong khai triển ở câu a), viết đẳng thức nhận được. Giải thích ý nghĩa của đẳng thức này.`,
      r`a) Write the binomial expansion of $(1 + x)^n$.
b) Set $x = 1$ in the expansion of part a) and write the resulting equality. Explain the meaning of this equality, noting that $C_n^k$ ($0 \le k \le n$) is exactly the number of $k$-element subsets of an $n$-element set.
c) Similarly, set $x = -1$ in the expansion of part a) and write the resulting equality. Explain its meaning.`
    ),
    hint: T(
      r`a) Dùng $a = 1$ và $b = x$: số hạng thứ $k + 1$ là $C_n^k1^{n-k}x^k = C_n^kx^k$.
b) Thay $x = 1$: vế trái $(1 + 1)^n = 2^n$. Vế phải là tổng số tập con theo từng số phần tử.
c) Thay $x = -1$: vế trái $(1 - 1)^n = 0$ (với $n \ge 1$), vế phải có dấu $+, -$ xen kẽ.`,
      r`a) Use $a = 1$ and $b = x$: the $(k + 1)$-th term is $C_n^k1^{n-k}x^k = C_n^kx^k$.
b) Substitute $x = 1$: left side $(1 + 1)^n = 2^n$. The right side is the total number of subsets counted by size.
c) Substitute $x = -1$: left side $(1 - 1)^n = 0$ (for $n \ge 1$), the right side has alternating signs $+, -$.`
    ),
    solution: T(
      r`a) $(1 + x)^n = C_n^0 + C_n^1x + C_n^2x^2 + \cdots + C_n^{n-1}x^{n-1} + C_n^nx^n$.
b) Cho $x = 1$: $2^n = C_n^0 + C_n^1 + C_n^2 + \cdots + C_n^n$.
Ý nghĩa: vì $C_n^k$ là số tập con gồm $k$ phần tử của một tập hợp có $n$ phần tử nên vế phải là tổng số tất cả các tập con (có $0, 1, 2, \dots, n$ phần tử). Vậy một tập hợp có $n$ phần tử có tất cả $2^n$ tập con.
c) Cho $x = -1$: $0 = C_n^0 - C_n^1 + C_n^2 - \cdots + (-1)^nC_n^n$ (với $n \ge 1$), tức là $C_n^0 + C_n^2 + C_n^4 + \cdots = C_n^1 + C_n^3 + C_n^5 + \cdots$.
Ý nghĩa: số tập con có số phần tử chẵn bằng số tập con có số phần tử lẻ; vì tổng của chúng là $2^n$ nên mỗi loại có $2^{n-1}$ tập con.`,
      r`a) $(1 + x)^n = C_n^0 + C_n^1x + C_n^2x^2 + \cdots + C_n^{n-1}x^{n-1} + C_n^nx^n$.
b) Setting $x = 1$: $2^n = C_n^0 + C_n^1 + C_n^2 + \cdots + C_n^n$.
Meaning: since $C_n^k$ is the number of $k$-element subsets of an $n$-element set, the right side is the total number of all subsets (with $0, 1, 2, \dots, n$ elements). So an $n$-element set has $2^n$ subsets in total.
c) Setting $x = -1$: $0 = C_n^0 - C_n^1 + C_n^2 - \cdots + (-1)^nC_n^n$ (for $n \ge 1$), i.e. $C_n^0 + C_n^2 + C_n^4 + \cdots = C_n^1 + C_n^3 + C_n^5 + \cdots$.
Meaning: the number of subsets with an even number of elements equals the number with an odd number of elements; since they add up to $2^n$, each kind has $2^{n-1}$ subsets.`
    ),
  },
  {
    id: 'bt-2-9', page: 37, sectionId: 'muc-3', kind: 'bt', level: 'basic',
    name: T('Bài tập 2.9', 'Exercise 2.9'),
    problem: T(r`Sử dụng tam giác Pascal, viết khai triển: a) $(x - 1)^5$; b) $(2x - 3y)^4$.`, r`Using Pascal’s triangle, write the expansion: a) $(x - 1)^5$; b) $(2x - 3y)^4$.`),
    hint: T(
      r`a) Hàng $5$: $1, 5, 10, 10, 5, 1$ với $a = x$, $b = -1$.
b) Hàng $4$: $1, 4, 6, 4, 1$ với $a = 2x$, $b = -3y$.
Đặt $b$ trong ngoặc và tính các luỹ thừa của $-1$ hoặc của $-3y$ cẩn thận.`,
      r`a) Row $5$: $1, 5, 10, 10, 5, 1$ with $a = x$, $b = -1$.
b) Row $4$: $1, 4, 6, 4, 1$ with $a = 2x$, $b = -3y$.
Put $b$ in parentheses and compute the powers of $-1$ or $-3y$ carefully.`
    ),
    solution: T(
      r`a) $(x - 1)^5 = x^5 + 5x^4(-1) + 10x^3(-1)^2 + 10x^2(-1)^3 + 5x(-1)^4 + (-1)^5 = x^5 - 5x^4 + 10x^3 - 10x^2 + 5x - 1$.
b) $(2x - 3y)^4 = (2x)^4 + 4(2x)^3(-3y) + 6(2x)^2(-3y)^2 + 4(2x)(-3y)^3 + (-3y)^4 = 16x^4 - 96x^3y + 216x^2y^2 - 216xy^3 + 81y^4$.`,
      r`a) $(x - 1)^5 = x^5 + 5x^4(-1) + 10x^3(-1)^2 + 10x^2(-1)^3 + 5x(-1)^4 + (-1)^5 = x^5 - 5x^4 + 10x^3 - 10x^2 + 5x - 1$.
b) $(2x - 3y)^4 = (2x)^4 + 4(2x)^3(-3y) + 6(2x)^2(-3y)^2 + 4(2x)(-3y)^3 + (-3y)^4 = 16x^4 - 96x^3y + 216x^2y^2 - 216xy^3 + 81y^4$.`
    ),
  },
  {
    id: 'bt-2-10', page: 37, sectionId: 'muc-3', kind: 'bt', level: 'basic',
    name: T('Bài tập 2.10', 'Exercise 2.10'),
    problem: T(r`Viết khai triển theo nhị thức Newton: a) $(x + y)^6$; b) $(1 - 2x)^5$.`, r`Write the expansion by Newton’s binomial theorem: a) $(x + y)^6$; b) $(1 - 2x)^5$.`),
    hint: T(
      r`a) Dùng $C_6^k$: $1, 6, 15, 20, 15, 6, 1$.
b) $a = 1$, $b = -2x$, $n = 5$: số hạng thứ $k + 1$ là $C_5^k(-2x)^k$.
$C_5^k$ lần lượt $1, 5, 10, 10, 5, 1$ và $(-2)^k$ lần lượt $1, -2, 4, -8, 16, -32$.`,
      r`a) Use $C_6^k$: $1, 6, 15, 20, 15, 6, 1$.
b) $a = 1$, $b = -2x$, $n = 5$: the $(k + 1)$-th term is $C_5^k(-2x)^k$.
$C_5^k$ are $1, 5, 10, 10, 5, 1$ and $(-2)^k$ are $1, -2, 4, -8, 16, -32$.`
    ),
    solution: T(
      r`a) $(x + y)^6 = C_6^0x^6 + C_6^1x^5y + C_6^2x^4y^2 + C_6^3x^3y^3 + C_6^4x^2y^4 + C_6^5xy^5 + C_6^6y^6 = x^6 + 6x^5y + 15x^4y^2 + 20x^3y^3 + 15x^2y^4 + 6xy^5 + y^6$.
b) $(1 - 2x)^5 = C_5^0 + C_5^1(-2x) + C_5^2(-2x)^2 + C_5^3(-2x)^3 + C_5^4(-2x)^4 + C_5^5(-2x)^5 = 1 - 10x + 40x^2 - 80x^3 + 80x^4 - 32x^5$.`,
      r`a) $(x + y)^6 = C_6^0x^6 + C_6^1x^5y + C_6^2x^4y^2 + C_6^3x^3y^3 + C_6^4x^2y^4 + C_6^5xy^5 + C_6^6y^6 = x^6 + 6x^5y + 15x^4y^2 + 20x^3y^3 + 15x^2y^4 + 6xy^5 + y^6$.
b) $(1 - 2x)^5 = C_5^0 + C_5^1(-2x) + C_5^2(-2x)^2 + C_5^3(-2x)^3 + C_5^4(-2x)^4 + C_5^5(-2x)^5 = 1 - 10x + 40x^2 - 80x^3 + 80x^4 - 32x^5$.`
    ),
  },
  {
    id: 'bt-2-11', page: 37, sectionId: 'muc-4', kind: 'bt', level: 'standard',
    name: T('Bài tập 2.11', 'Exercise 2.11'),
    problem: T(r`Tìm hệ số của $x^8$ trong khai triển của $(2x + 3)^{10}$.`, r`Find the coefficient of $x^8$ in the expansion of $(2x + 3)^{10}$.`),
    hint: T(
      r`$a = 2$, $b = 3$, $n = 10$, $k = 8$.
Hệ số của $x^k$ là $C_n^{n-k}a^kb^{n-k}$, tức $C_{10}^2 \cdot 2^8 \cdot 3^2$.
$C_{10}^2 = 45$, $2^8 = 256$, $3^2 = 9$.`,
      r`$a = 2$, $b = 3$, $n = 10$, $k = 8$.
The coefficient of $x^k$ is $C_n^{n-k}a^kb^{n-k}$, i.e. $C_{10}^2 \cdot 2^8 \cdot 3^2$.
$C_{10}^2 = 45$, $2^8 = 256$, $3^2 = 9$.`
    ),
    solution: T(
      r`Số hạng chứa $x^8$ trong khai triển của $(2x + 3)^{10}$ là $C_{10}^{2}(2x)^83^{2}$.
Hệ số của $x^8$ là $C_{10}^2 \cdot 2^8 \cdot 3^2 = 45 \cdot 256 \cdot 9 = 103\,680$.`,
      r`The term containing $x^8$ in the expansion of $(2x + 3)^{10}$ is $C_{10}^{2}(2x)^83^{2}$.
The coefficient of $x^8$ is $C_{10}^2 \cdot 2^8 \cdot 3^2 = 45 \cdot 256 \cdot 9 = 103{,}680$.`
    ),
  },
  {
    id: 'bt-2-12', page: 37, sectionId: 'muc-4', kind: 'bt', level: 'standard',
    name: T('Bài tập 2.12', 'Exercise 2.12'),
    problem: T(r`Biết hệ số của $x^2$ trong khai triển của $(1 - 3x)^n$ là $90$. Tìm $n$.`, r`Given that the coefficient of $x^2$ in the expansion of $(1 - 3x)^n$ is $90$. Find $n$.`),
    hint: T(
      r`$(1 - 3x)^n = (-3x + 1)^n$ nên $a = -3$, $b = 1$.
Hệ số của $x^2$ là $C_n^{n-2}(-3)^2 = 9C_n^2$.
Giải $9C_n^2 = 90$, tức $C_n^2 = 10$, hay $n(n - 1) = 20$ với $n \ge 2$.`,
      r`$(1 - 3x)^n = (-3x + 1)^n$, so $a = -3$, $b = 1$.
The coefficient of $x^2$ is $C_n^{n-2}(-3)^2 = 9C_n^2$.
Solve $9C_n^2 = 90$, i.e. $C_n^2 = 10$, or $n(n - 1) = 20$ with $n \ge 2$.`
    ),
    solution: T(
      r`Số hạng chứa $x^2$ trong khai triển của $(1 - 3x)^n$ là $C_n^2(-3x)^2 = 9C_n^2x^2$, nên hệ số của $x^2$ là $9C_n^2$.
Theo đề: $9C_n^2 = 90$, suy ra $C_n^2 = 10$, tức $\dfrac{n(n - 1)}{2} = 10$ hay $n^2 - n - 20 = 0$, nên $n = 5$ hoặc $n = -4$. Vì $n \ge 2$ là số nguyên dương nên $n = 5$.
(Kiểm tra: $C_5^2 = 10$ và $9 \cdot 10 = 90$.)`,
      r`The term containing $x^2$ in the expansion of $(1 - 3x)^n$ is $C_n^2(-3x)^2 = 9C_n^2x^2$, so the coefficient of $x^2$ is $9C_n^2$.
Given $9C_n^2 = 90$, so $C_n^2 = 10$, i.e. $\dfrac{n(n - 1)}{2} = 10$ or $n^2 - n - 20 = 0$, giving $n = 5$ or $n = -4$. Since $n \ge 2$ is a positive integer, $n = 5$.
(Check: $C_5^2 = 10$ and $9 \cdot 10 = 90$.)`
    ),
  },
  {
    id: 'bt-2-13', page: 37, sectionId: 'muc-4', kind: 'bt', level: 'standard',
    name: T('Bài tập 2.13', 'Exercise 2.13'),
    problem: T(r`Từ khai triển biểu thức $(3x - 5)^4$ thành đa thức, hãy tính tổng các hệ số của đa thức nhận được.`, r`From the expansion of $(3x - 5)^4$ as a polynomial, compute the sum of the coefficients of the resulting polynomial.`),
    hint: T(
      r`Gọi $P(x) = (3x - 5)^4 = a_4x^4 + a_3x^3 + a_2x^2 + a_1x + a_0$.
Tổng các hệ số là $a_4 + a_3 + a_2 + a_1 + a_0 = P(1)$.
Thay $x = 1$ vào biểu thức ban đầu.`,
      r`Let $P(x) = (3x - 5)^4 = a_4x^4 + a_3x^3 + a_2x^2 + a_1x + a_0$.
The sum of the coefficients is $a_4 + a_3 + a_2 + a_1 + a_0 = P(1)$.
Substitute $x = 1$ into the original expression.`
    ),
    solution: T(
      r`Gọi $P(x) = (3x - 5)^4 = a_4x^4 + a_3x^3 + a_2x^2 + a_1x + a_0$. Tổng các hệ số là $a_4 + a_3 + a_2 + a_1 + a_0 = P(1) = (3 - 5)^4 = (-2)^4 = 16$.
(Kiểm tra bằng khai triển: $(3x - 5)^4 = 81x^4 - 540x^3 + 1350x^2 - 1500x + 625$ và $81 - 540 + 1350 - 1500 + 625 = 16$.)`,
      r`Let $P(x) = (3x - 5)^4 = a_4x^4 + a_3x^3 + a_2x^2 + a_1x + a_0$. The sum of the coefficients is $a_4 + a_3 + a_2 + a_1 + a_0 = P(1) = (3 - 5)^4 = (-2)^4 = 16$.
(Check by expanding: $(3x - 5)^4 = 81x^4 - 540x^3 + 1350x^2 - 1500x + 625$ and $81 - 540 + 1350 - 1500 + 625 = 16$.)`
    ),
  },
  {
    id: 'bt-2-14', page: 37, sectionId: 'muc-4', kind: 'bt', level: 'advanced',
    name: T('Bài tập 2.14', 'Exercise 2.14'),
    problem: T(r`Tìm hệ số của $x^5$ trong khai triển thành đa thức của biểu thức $x(1 - 2x)^5 + x^2(1 + 3x)^{10}$.`, r`Find the coefficient of $x^5$ in the expansion as a polynomial of the expression $x(1 - 2x)^5 + x^2(1 + 3x)^{10}$.`),
    hint: T(
      r`Xét riêng từng phần. Phần $x(1 - 2x)^5$ chứa $x^5$ khi $(1 - 2x)^5$ chứa $x^4$.
Phần $x^2(1 + 3x)^{10}$ chứa $x^5$ khi $(1 + 3x)^{10}$ chứa $x^3$.
Hệ số của $x^4$ trong $(1 - 2x)^5$ là $C_5^4(-2)^4$; hệ số của $x^3$ trong $(1 + 3x)^{10}$ là $C_{10}^3 \cdot 3^3$.`,
      r`Treat each part separately. The part $x(1 - 2x)^5$ contains $x^5$ when $(1 - 2x)^5$ contains $x^4$.
The part $x^2(1 + 3x)^{10}$ contains $x^5$ when $(1 + 3x)^{10}$ contains $x^3$.
The coefficient of $x^4$ in $(1 - 2x)^5$ is $C_5^4(-2)^4$; the coefficient of $x^3$ in $(1 + 3x)^{10}$ is $C_{10}^3 \cdot 3^3$.`
    ),
    solution: T(
      r`• Trong $x(1 - 2x)^5$: số hạng chứa $x^4$ của $(1 - 2x)^5$ là $C_5^4(-2x)^4 = 5 \cdot 16x^4 = 80x^4$; nhân với $x$ được $80x^5$. Hệ số là $80$.
• Trong $x^2(1 + 3x)^{10}$: số hạng chứa $x^3$ của $(1 + 3x)^{10}$ là $C_{10}^3(3x)^3 = 120 \cdot 27x^3 = 3240x^3$; nhân với $x^2$ được $3240x^5$. Hệ số là $3240$.
Vậy hệ số của $x^5$ trong biểu thức là $80 + 3240 = 3320$.`,
      r`• In $x(1 - 2x)^5$: the term containing $x^4$ of $(1 - 2x)^5$ is $C_5^4(-2x)^4 = 5 \cdot 16x^4 = 80x^4$; multiplying by $x$ gives $80x^5$. The coefficient is $80$.
• In $x^2(1 + 3x)^{10}$: the term containing $x^3$ of $(1 + 3x)^{10}$ is $C_{10}^3(3x)^3 = 120 \cdot 27x^3 = 3240x^3$; multiplying by $x^2$ gives $3240x^5$. The coefficient is $3240$.
So the coefficient of $x^5$ in the expression is $80 + 3240 = 3320$.`
    ),
  },
  {
    id: 'bt-2-15', page: 37, sectionId: 'muc-5', kind: 'bt', level: 'advanced',
    name: T('Bài tập 2.15', 'Exercise 2.15'),
    problem: T(
      r`Tính tổng sau đây: $C_{2021}^0 - 2C_{2021}^1 + 2^2C_{2021}^2 - 2^3C_{2021}^3 + \cdots - 2^{2021}C_{2021}^{2021}$.`,
      r`Compute the following sum: $C_{2021}^0 - 2C_{2021}^1 + 2^2C_{2021}^2 - 2^3C_{2021}^3 + \cdots - 2^{2021}C_{2021}^{2021}$.`
    ),
    hint: T(
      r`Các số hạng có dạng $C_{2021}^k(-2)^k$: dấu xen kẽ do $(-2)^k$.
Nhận ra đây là khai triển nhị thức Newton của $(1 + (-2))^{2021}$ với $a = 1$, $b = -2$.
Tính $(1 - 2)^{2021}$.`,
      r`The terms have the form $C_{2021}^k(-2)^k$: the signs alternate because of $(-2)^k$.
Recognize the binomial expansion of $(1 + (-2))^{2021}$ with $a = 1$, $b = -2$.
Compute $(1 - 2)^{2021}$.`
    ),
    solution: T(
      r`Số hạng tổng quát của tổng là $C_{2021}^k(-2)^k$ ($k = 0, 1, \dots, 2021$); số hạng cuối $C_{2021}^{2021}(-2)^{2021} = -2^{2021}C_{2021}^{2021}$ đúng như đề.
Theo công thức nhị thức Newton với $a = 1$, $b = -2$: $(1 - 2)^{2021} = \sum_{k=0}^{2021} C_{2021}^k\,1^{2021-k}(-2)^k = C_{2021}^0 - 2C_{2021}^1 + 2^2C_{2021}^2 - \cdots - 2^{2021}C_{2021}^{2021}$.
Vậy tổng cần tính bằng $(1 - 2)^{2021} = (-1)^{2021} = -1$.`,
      r`The general term of the sum is $C_{2021}^k(-2)^k$ ($k = 0, 1, \dots, 2021$); the last term $C_{2021}^{2021}(-2)^{2021} = -2^{2021}C_{2021}^{2021}$ matches the problem.
By Newton’s binomial formula with $a = 1$, $b = -2$: $(1 - 2)^{2021} = \sum_{k=0}^{2021} C_{2021}^k\,1^{2021-k}(-2)^k = C_{2021}^0 - 2C_{2021}^1 + 2^2C_{2021}^2 - \cdots - 2^{2021}C_{2021}^{2021}$.
So the required sum equals $(1 - 2)^{2021} = (-1)^{2021} = -1$.`
    ),
  },
  {
    id: 'bt-2-16', page: 37, sectionId: 'muc-5', kind: 'bt', level: 'advanced',
    name: T('Bài tập 2.16', 'Exercise 2.16'),
    problem: T(
      r`Tìm số tự nhiên $n$ thoả mãn $C_{2n}^0 + C_{2n}^2 + C_{2n}^4 + \cdots + C_{2n}^{2n} = 2^{2021}$.`,
      r`Find the natural number $n$ satisfying $C_{2n}^0 + C_{2n}^2 + C_{2n}^4 + \cdots + C_{2n}^{2n} = 2^{2021}$.`
    ),
    hint: T(
      r`Gọi $S = C_{2n}^0 + C_{2n}^2 + \cdots + C_{2n}^{2n}$ (tổng các số tổ hợp có chỉ số dưới chẵn).
Cho $x = 1$ rồi $x = -1$ trong $(1 + x)^{2n}$ và cộng hai đẳng thức lại để các số hạng chỉ số lẻ triệt tiêu.
Suy ra $S$ theo $n$ rồi giải $S = 2^{2021}$.`,
      r`Let $S = C_{2n}^0 + C_{2n}^2 + \cdots + C_{2n}^{2n}$ (the sum of combinations with even lower index).
Set $x = 1$ and then $x = -1$ in $(1 + x)^{2n}$ and add the two equalities so that the odd-index terms cancel.
Deduce $S$ in terms of $n$, then solve $S = 2^{2021}$.`
    ),
    solution: T(
      r`Từ $(1 + x)^{2n} = C_{2n}^0 + C_{2n}^1x + C_{2n}^2x^2 + \cdots + C_{2n}^{2n}x^{2n}$:
cho $x = 1$: $2^{2n} = C_{2n}^0 + C_{2n}^1 + C_{2n}^2 + \cdots + C_{2n}^{2n}$;
cho $x = -1$: $0 = C_{2n}^0 - C_{2n}^1 + C_{2n}^2 - \cdots + C_{2n}^{2n}$.
Cộng hai đẳng thức: $2^{2n} = 2\,(C_{2n}^0 + C_{2n}^2 + \cdots + C_{2n}^{2n})$, nên $S = 2^{2n-1}$.
Theo đề $2^{2n-1} = 2^{2021}$ suy ra $2n - 1 = 2021$, tức $n = 1011$.`,
      r`From $(1 + x)^{2n} = C_{2n}^0 + C_{2n}^1x + C_{2n}^2x^2 + \cdots + C_{2n}^{2n}x^{2n}$:
set $x = 1$: $2^{2n} = C_{2n}^0 + C_{2n}^1 + C_{2n}^2 + \cdots + C_{2n}^{2n}$;
set $x = -1$: $0 = C_{2n}^0 - C_{2n}^1 + C_{2n}^2 - \cdots + C_{2n}^{2n}$.
Adding the two equalities: $2^{2n} = 2\,(C_{2n}^0 + C_{2n}^2 + \cdots + C_{2n}^{2n})$, so $S = 2^{2n-1}$.
By the problem $2^{2n-1} = 2^{2021}$, so $2n - 1 = 2021$, i.e. $n = 1011$.`
    ),
  },
  {
    id: 'bt-2-17', page: 37, sectionId: 'muc-5', kind: 'bt', level: 'standard',
    name: T('Bài tập 2.17', 'Exercise 2.17'),
    problem: T(
      r`Tìm số nguyên dương $n$ sao cho $C_n^0 + 2C_n^1 + 4C_n^2 + \cdots + 2^nC_n^n = 243$.`,
      r`Find the positive integer $n$ such that $C_n^0 + 2C_n^1 + 4C_n^2 + \cdots + 2^nC_n^n = 243$.`
    ),
    hint: T(
      r`Các số hạng có dạng $2^kC_n^k$: đó là khai triển của $(1 + 2)^n$ với $a = 1$, $b = 2$.
Vậy vế trái bằng $3^n$.
Giải $3^n = 243 = 3^5$.`,
      r`The terms have the form $2^kC_n^k$: this is the expansion of $(1 + 2)^n$ with $a = 1$, $b = 2$.
So the left side equals $3^n$.
Solve $3^n = 243 = 3^5$.`
    ),
    solution: T(
      r`Theo công thức nhị thức Newton với $a = 1$, $b = 2$: $(1 + 2)^n = C_n^0 + 2C_n^1 + 2^2C_n^2 + \cdots + 2^nC_n^n$.
Vậy vế trái bằng $3^n$. Theo đề $3^n = 243 = 3^5$ nên $n = 5$.`,
      r`By Newton’s binomial formula with $a = 1$, $b = 2$: $(1 + 2)^n = C_n^0 + 2C_n^1 + 2^2C_n^2 + \cdots + 2^nC_n^n$.
So the left side equals $3^n$. By the problem $3^n = 243 = 3^5$, so $n = 5$.`
    ),
  },
  {
    id: 'bt-2-18', page: 37, sectionId: 'muc-4', kind: 'bt', level: 'advanced',
    name: T('Bài tập 2.18', 'Exercise 2.18'),
    problem: T(
      r`Biết rằng $(2 + x)^{100} = a_0 + a_1x + a_2x^2 + \cdots + a_{100}x^{100}$. Với giá trị nào của $k$ ($0 \le k \le 100$) thì $a_k$ lớn nhất?`,
      r`Given $(2 + x)^{100} = a_0 + a_1x + a_2x^2 + \cdots + a_{100}x^{100}$. For which value of $k$ ($0 \le k \le 100$) is $a_k$ the greatest?`
    ),
    hint: T(
      r`Hệ số của $x^k$ là $a_k = C_{100}^k \cdot 2^{100-k}$ (đều dương).
Xét tỉ số $\dfrac{a_{k+1}}{a_k} = \dfrac{C_{100}^{k+1}\,2^{99-k}}{C_{100}^k\,2^{100-k}} = \dfrac{100 - k}{2(k + 1)}$.
So sánh tỉ số này với $1$ để biết khi nào dãy $a_k$ tăng, khi nào giảm.`,
      r`The coefficient of $x^k$ is $a_k = C_{100}^k \cdot 2^{100-k}$ (all positive).
Consider the ratio $\dfrac{a_{k+1}}{a_k} = \dfrac{C_{100}^{k+1}\,2^{99-k}}{C_{100}^k\,2^{100-k}} = \dfrac{100 - k}{2(k + 1)}$.
Compare this ratio with $1$ to see when the sequence $a_k$ increases and when it decreases.`
    ),
    solution: T(
      r`Số hạng chứa $x^k$ là $C_{100}^k\,2^{100-k}x^k$ nên $a_k = C_{100}^k\,2^{100-k} > 0$.
Với $0 \le k \le 99$, $\dfrac{a_{k+1}}{a_k} = \dfrac{C_{100}^{k+1}}{C_{100}^k} \cdot \dfrac{2^{99-k}}{2^{100-k}} = \dfrac{100 - k}{k + 1} \cdot \dfrac{1}{2} = \dfrac{100 - k}{2(k + 1)}$.
$a_{k+1} > a_k$ khi $100 - k > 2(k + 1)$, tức $3k < 98$ hay $k \le 32$; $a_{k+1} < a_k$ khi $3k > 98$ hay $k \ge 33$ (không có trường hợp bằng nhau vì $98$ không chia hết cho $3$).
Vậy $a_0 < a_1 < \cdots < a_{33}$ và $a_{33} > a_{34} > \cdots > a_{100}$.
Do đó $a_k$ lớn nhất khi $k = 33$.`,
      r`The term containing $x^k$ is $C_{100}^k\,2^{100-k}x^k$, so $a_k = C_{100}^k\,2^{100-k} > 0$.
For $0 \le k \le 99$, $\dfrac{a_{k+1}}{a_k} = \dfrac{C_{100}^{k+1}}{C_{100}^k} \cdot \dfrac{2^{99-k}}{2^{100-k}} = \dfrac{100 - k}{k + 1} \cdot \dfrac{1}{2} = \dfrac{100 - k}{2(k + 1)}$.
$a_{k+1} > a_k$ when $100 - k > 2(k + 1)$, i.e. $3k < 98$ or $k \le 32$; $a_{k+1} < a_k$ when $3k > 98$ or $k \ge 33$ (there is no equality because $98$ is not divisible by $3$).
So $a_0 < a_1 < \cdots < a_{33}$ and $a_{33} > a_{34} > \cdots > a_{100}$.
Hence $a_k$ is the greatest when $k = 33$.`
    ),
    teacherNote: 'Đáp số k = 33. Phương pháp so sánh tỉ số a_{k+1}/a_k với 1 là chuẩn cho dạng “hệ số lớn nhất”; có thể cho học sinh kiểm tra bằng canvas "coef" hoặc Tab 2 (máy tìm hệ số lớn nhất).',
  },
  {
    id: 'em-co-biet', page: 37, sectionId: 'muc-5', kind: 'doc', level: 'basic',
    name: T('Em có biết? – Pascal và Newton', 'Did you know? – Pascal and Newton'),
    problem: T(
      r`Tam giác Pascal được đặt tên theo nhà toán học người Pháp Blaise Pascal ($1623 - 1662$). Ông là người có công lớn trong việc mở ra hai lĩnh vực mới trong toán học là Hình học xạ ảnh và Lí thuyết xác suất. Thật ra tam giác Pascal đã được nghiên cứu từ nhiều thế kỉ trước đó bởi các nhà toán học Ấn Độ, Ba Tư, Trung Hoa, Đức, Ý.
Nhị thức Newton được đặt tên theo nhà bác học người Anh Isaac Newton ($1643 - 1727$). Ông được biết đến như một trong những nhà toán học vĩ đại nhất của mọi thời đại, đồng thời là một trong những nhà khoa học có ảnh hưởng nhất trong lịch sử khoa học. Thật ra công thức nói tới được biết đến từ trước. Newton là người có công mở rộng công thức cho trường hợp $n$ là số thực!`,
      r`Pascal’s triangle is named after the French mathematician Blaise Pascal ($1623 - 1662$). He contributed greatly to opening two new fields of mathematics: projective geometry and probability theory. In fact Pascal’s triangle had been studied centuries earlier by mathematicians in India, Persia, China, Germany and Italy.
Newton’s binomial is named after the English scientist Isaac Newton ($1643 - 1727$). He is known as one of the greatest mathematicians of all time and one of the most influential scientists in the history of science. In fact the formula was known before him. Newton extended the formula to the case where $n$ is a real number!`
    ),
    hint: T(
      r`Đây là phần đọc thêm, không có bài tập tính toán.
Hãy tóm tắt: ai đặt tên tam giác, ai đặt tên nhị thức, và điều gì được mở rộng.`,
      r`This is further reading with no calculation exercise.
Summarize: who gave the triangle its name, who gave the binomial its name, and what was extended.`
    ),
    solution: T(
      r`Tóm tắt: tam giác Pascal mang tên Blaise Pascal nhưng đã được nhiều nền toán học (Ấn Độ, Ba Tư, Trung Hoa, Đức, Ý) nghiên cứu từ trước; nhị thức Newton mang tên Isaac Newton nhưng công thức đã được biết từ trước, và đóng góp của Newton là mở rộng công thức cho số mũ $n$ là số thực.`,
      r`Summary: Pascal’s triangle bears Blaise Pascal’s name but had been studied earlier in several mathematical traditions (India, Persia, China, Germany, Italy); Newton’s binomial bears Isaac Newton’s name but the formula was known earlier, and Newton’s contribution was extending it to real exponents $n$.`
    ),
  },
];

// ---------------------------------------------------------------------
// 6. LUYỆN TẬP (Tab 4) – 3 phần theo cấu trúc đề mới
//    'nb' = Nhận biết · 'th' = Thông hiểu · 'vd' = Vận dụng
// ---------------------------------------------------------------------
export type Lv = 'nb' | 'th' | 'vd';

export const QUIZ = {
  // PHẦN I – Trắc nghiệm nhiều lựa chọn (6 câu: 3 nhận biết + 3 thông hiểu). correctIndex: 0=A, 1=B, 2=C, 3=D
  multipleChoice: [
    {
      id: 'mcq-1', lv: 'nb' as Lv,
      question: T(r`Khai triển của $(a + b)^n$ có bao nhiêu số hạng?`, r`How many terms does the expansion of $(a + b)^n$ have?`),
      options: [
        T(r`$n$`, r`$n$`),
        T(r`$n + 1$`, r`$n + 1$`),
        T(r`$n + 2$`, r`$n + 2$`),
        T(r`$2n$`, r`$2n$`),
      ],
      correctIndex: 1,
      explanation: T(
        r`Các số mũ của $a$ lần lượt là $n, n - 1, \dots, 0$: có $n + 1$ số hạng (từ $a^n$ đến $b^n$).`,
        r`The exponents of $a$ are $n, n - 1, \dots, 0$: there are $n + 1$ terms (from $a^n$ to $b^n$).`
      ),
    },
    {
      id: 'mcq-2', lv: 'nb' as Lv,
      question: T(r`Hàng $5$ của tam giác Pascal (hàng đầu tiên là hàng $0$) là:`, r`Row $5$ of Pascal’s triangle (the first row is row $0$) is:`),
      options: [
        T(r`$1, 4, 6, 4, 1$`, r`$1, 4, 6, 4, 1$`),
        T(r`$1, 5, 5, 1$`, r`$1, 5, 5, 1$`),
        T(r`$1, 6, 15, 20, 15, 6, 1$`, r`$1, 6, 15, 20, 15, 6, 1$`),
        T(r`$1, 5, 10, 10, 5, 1$`, r`$1, 5, 10, 10, 5, 1$`),
      ],
      correctIndex: 3,
      explanation: T(
        r`Hàng $5$ ứng với các hệ số của $(a + b)^5$: $1, 5, 10, 10, 5, 1$. ($1, 4, 6, 4, 1$ là hàng $4$; $1, 6, 15, 20, 15, 6, 1$ là hàng $6$.)`,
        r`Row $5$ gives the coefficients of $(a + b)^5$: $1, 5, 10, 10, 5, 1$. ($1, 4, 6, 4, 1$ is row $4$; $1, 6, 15, 20, 15, 6, 1$ is row $6$.)`
      ),
    },
    {
      id: 'mcq-3', lv: 'nb' as Lv,
      question: T(r`Tính chất đối xứng của các số tổ hợp là:`, r`The symmetry property of the combination numbers is:`),
      options: [
        T(r`$C_n^k = C_n^{n-k}$`, r`$C_n^k = C_n^{n-k}$`),
        T(r`$C_n^k = C_n^{k+1}$`, r`$C_n^k = C_n^{k+1}$`),
        T(r`$C_n^k = C_{n-1}^k$`, r`$C_n^k = C_{n-1}^k$`),
        T(r`$C_n^k = 2C_n^{n-k}$`, r`$C_n^k = 2C_n^{n-k}$`),
      ],
      correctIndex: 0,
      explanation: T(
        r`Chọn $k$ phần tử cũng như chọn $n - k$ phần tử còn lại: $C_n^k = C_n^{n-k}$ ($0 \le k \le n$).`,
        r`Choosing $k$ elements is the same as choosing the remaining $n - k$: $C_n^k = C_n^{n-k}$ ($0 \le k \le n$).`
      ),
    },
    {
      id: 'mcq-4', lv: 'th' as Lv,
      question: T(r`Hệ số của $x^2$ trong khai triển của $(x + 2)^4$ là:`, r`The coefficient of $x^2$ in the expansion of $(x + 2)^4$ is:`),
      options: [
        T(r`$6$`, r`$6$`),
        T(r`$12$`, r`$12$`),
        T(r`$24$`, r`$24$`),
        T(r`$48$`, r`$48$`),
      ],
      correctIndex: 2,
      explanation: T(
        r`Hệ số của $x^k$ là $C_n^{n-k}a^kb^{n-k}$ với $a = 1$, $b = 2$, $n = 4$, $k = 2$: $C_4^2 \cdot 1^2 \cdot 2^2 = 6 \cdot 4 = 24$.`,
        r`The coefficient of $x^k$ is $C_n^{n-k}a^kb^{n-k}$ with $a = 1$, $b = 2$, $n = 4$, $k = 2$: $C_4^2 \cdot 1^2 \cdot 2^2 = 6 \cdot 4 = 24$.`
      ),
    },
    {
      id: 'mcq-5', lv: 'th' as Lv,
      question: T(r`Tổng các hệ số của đa thức nhận được khi khai triển $(2x - 1)^5$ là:`, r`The sum of the coefficients of the polynomial obtained by expanding $(2x - 1)^5$ is:`),
      options: [
        T(r`$0$`, r`$0$`),
        T(r`$1$`, r`$1$`),
        T(r`$32$`, r`$32$`),
        T(r`$-1$`, r`$-1$`),
      ],
      correctIndex: 1,
      explanation: T(
        r`Tổng các hệ số bằng giá trị của đa thức tại $x = 1$: $(2 \cdot 1 - 1)^5 = 1$.`,
        r`The sum of the coefficients equals the value of the polynomial at $x = 1$: $(2 \cdot 1 - 1)^5 = 1$.`
      ),
    },
    {
      id: 'mcq-6', lv: 'th' as Lv,
      question: T(r`Giá trị của $C_5^0 + C_5^1 + C_5^2 + C_5^3 + C_5^4 + C_5^5$ là:`, r`The value of $C_5^0 + C_5^1 + C_5^2 + C_5^3 + C_5^4 + C_5^5$ is:`),
      options: [
        T(r`$16$`, r`$16$`),
        T(r`$25$`, r`$25$`),
        T(r`$64$`, r`$64$`),
        T(r`$32$`, r`$32$`),
      ],
      correctIndex: 3,
      explanation: T(
        r`Cho $x = 1$ trong $(1 + x)^5$: tổng bằng $2^5 = 32$ ($1 + 5 + 10 + 10 + 5 + 1 = 32$).`,
        r`Setting $x = 1$ in $(1 + x)^5$: the sum equals $2^5 = 32$ ($1 + 5 + 10 + 10 + 5 + 1 = 32$).`
      ),
    },
  ],

  // PHẦN II – Đúng/Sai (2 câu × 4 ý): tf-1 thông hiểu, tf-2 vận dụng
  trueFalse: [
    {
      id: 'tf-1', lv: 'th' as Lv,
      stem: T(
        r`Khai triển $(2x - 3)^4$ thành đa thức. Xét tính đúng sai của các khẳng định sau:`,
        r`Expand $(2x - 3)^4$ as a polynomial. Decide whether each statement is true or false:`
      ),
      statements: [
        {
          text: T(r`Khai triển có $4$ số hạng.`, r`The expansion has $4$ terms.`), isTrue: false,
          explanation: T(
            r`Khai triển của $(a + b)^4$ có $4 + 1 = 5$ số hạng.`,
            r`The expansion of $(a + b)^4$ has $4 + 1 = 5$ terms.`
          ),
        },
        {
          text: T(r`Hệ số của $x^3$ là $-96$.`, r`The coefficient of $x^3$ is $-96$.`), isTrue: true,
          explanation: T(
            r`$C_4^1(2x)^3(-3) = 4 \cdot 8x^3 \cdot (-3) = -96x^3$.`,
            r`$C_4^1(2x)^3(-3) = 4 \cdot 8x^3 \cdot (-3) = -96x^3$.`
          ),
        },
        {
          text: T(r`Hệ số của $x$ là $-216$.`, r`The coefficient of $x$ is $-216$.`), isTrue: true,
          explanation: T(
            r`$C_4^3(2x)(-3)^3 = 4 \cdot 2x \cdot (-27) = -216x$.`,
            r`$C_4^3(2x)(-3)^3 = 4 \cdot 2x \cdot (-27) = -216x$.`
          ),
        },
        {
          text: T(r`Số hạng không chứa $x$ là $-81$.`, r`The term not containing $x$ is $-81$.`), isTrue: false,
          explanation: T(
            r`$(-3)^4 = +81$ (luỹ thừa chẵn của số âm là số dương).`,
            r`$(-3)^4 = +81$ (an even power of a negative number is positive).`
          ),
        },
      ],
    },
    {
      id: 'tf-2', lv: 'vd' as Lv,
      stem: T(
        r`Cho tập hợp $A$ có $6$ phần tử. Xét tính đúng sai của các khẳng định sau:`,
        r`Let $A$ be a set with $6$ elements. Decide whether each statement is true or false:`
      ),
      statements: [
        {
          text: T(r`Số tập con của $A$ gồm đúng $2$ phần tử là $15$.`, r`The number of subsets of $A$ with exactly $2$ elements is $15$.`), isTrue: true,
          explanation: T(
            r`$C_6^2 = \dfrac{6 \cdot 5}{2} = 15$.`,
            r`$C_6^2 = \dfrac{6 \cdot 5}{2} = 15$.`
          ),
        },
        {
          text: T(r`Số tập con của $A$ gồm đúng $3$ phần tử là $18$.`, r`The number of subsets of $A$ with exactly $3$ elements is $18$.`), isTrue: false,
          explanation: T(
            r`$C_6^3 = 20$ (số ở giữa của hàng $6$: $1, 6, 15, 20, 15, 6, 1$).`,
            r`$C_6^3 = 20$ (the middle number of row $6$: $1, 6, 15, 20, 15, 6, 1$).`
          ),
        },
        {
          text: T(r`Số tập con gồm $2$ phần tử bằng số tập con gồm $3$ phần tử.`, r`The number of $2$-element subsets equals the number of $3$-element subsets.`), isTrue: false,
          explanation: T(
            r`$C_6^2 = 15 \ne 20 = C_6^3$. (Tính đối xứng cho $C_6^2 = C_6^4$, không phải $C_6^3$.)`,
            r`$C_6^2 = 15 \ne 20 = C_6^3$. (Symmetry gives $C_6^2 = C_6^4$, not $C_6^3$.)`
          ),
        },
        {
          text: T(r`Tổng số tất cả các tập con của $A$ (kể cả tập rỗng) là $64$.`, r`The total number of subsets of $A$ (including the empty set) is $64$.`), isTrue: true,
          explanation: T(
            r`Cho $x = 1$ trong $(1 + x)^6$: $2^6 = 64$.`,
            r`Setting $x = 1$ in $(1 + x)^6$: $2^6 = 64$.`
          ),
        },
      ],
    },
  ],

  // PHẦN III – Trả lời ngắn (4 câu: 2 thông hiểu + 2 vận dụng)
  shortAnswer: [
    {
      id: 'sa-1', lv: 'th' as Lv,
      question: T(
        r`Tìm hệ số của $x^3$ trong khai triển của $(1 + 2x)^5$.`,
        r`Find the coefficient of $x^3$ in the expansion of $(1 + 2x)^5$.`
      ),
      answer: '80', acceptedAnswers: ['80'],
      explanation: T(
        r`Số hạng chứa $x^3$ là $C_5^3(2x)^3 = 10 \cdot 8x^3 = 80x^3$. Hệ số là $80$.`,
        r`The term containing $x^3$ is $C_5^3(2x)^3 = 10 \cdot 8x^3 = 80x^3$. The coefficient is $80$.`
      ),
    },
    {
      id: 'sa-2', lv: 'th' as Lv,
      question: T(
        r`Tính tổng $C_8^0 + C_8^1 + C_8^2 + \cdots + C_8^8$.`,
        r`Compute the sum $C_8^0 + C_8^1 + C_8^2 + \cdots + C_8^8$.`
      ),
      answer: '256', acceptedAnswers: ['256'],
      explanation: T(
        r`Cho $x = 1$ trong $(1 + x)^8$: tổng bằng $2^8 = 256$.`,
        r`Setting $x = 1$ in $(1 + x)^8$: the sum equals $2^8 = 256$.`
      ),
    },
    {
      id: 'sa-3', lv: 'vd' as Lv,
      question: T(
        r`Biết hệ số của $x^2$ trong khai triển của $(1 + 2x)^n$ là $60$. Tìm số nguyên dương $n$.`,
        r`Given that the coefficient of $x^2$ in the expansion of $(1 + 2x)^n$ is $60$. Find the positive integer $n$.`
      ),
      answer: '6', acceptedAnswers: ['6'],
      explanation: T(
        r`Hệ số của $x^2$ là $C_n^2 \cdot 2^2 = 4C_n^2 = 60$ nên $C_n^2 = 15$, tức $n(n - 1) = 30$ và $n = 6$.`,
        r`The coefficient of $x^2$ is $C_n^2 \cdot 2^2 = 4C_n^2 = 60$, so $C_n^2 = 15$, i.e. $n(n - 1) = 30$ and $n = 6$.`
      ),
    },
    {
      id: 'sa-4', lv: 'vd' as Lv,
      question: T(
        r`Tìm số nguyên dương $n$ thoả mãn $C_n^0 + 2C_n^1 + 4C_n^2 + \cdots + 2^nC_n^n = 2187$.`,
        r`Find the positive integer $n$ satisfying $C_n^0 + 2C_n^1 + 4C_n^2 + \cdots + 2^nC_n^n = 2187$.`
      ),
      answer: '7', acceptedAnswers: ['7'],
      explanation: T(
        r`Vế trái là khai triển của $(1 + 2)^n = 3^n$. Từ $3^n = 2187 = 3^7$ suy ra $n = 7$.`,
        r`The left side is the expansion of $(1 + 2)^n = 3^n$. From $3^n = 2187 = 3^7$ we get $n = 7$.`
      ),
    },
  ],
};

// ---------------------------------------------------------------------
// 7. NGỮ CẢNH CHO GIA SƯ AI (Tab 5)
// ---------------------------------------------------------------------
export const TUTOR_CONTEXT = {
  scope: T(
    'Toán 10 – Chuyên đề học tập – Kết nối tri thức với cuộc sống – Chuyên đề 2, Bài 4 Nhị thức Newton (tr.32–37): tam giác Pascal; số tổ hợp C_n^k và hai tính chất (đối xứng, hệ thức Pascal); công thức nhị thức Newton và chứng minh bằng quy nạp; số hạng tổng quát T_{k+1}; hệ số của x^k trong (ax + b)^n; các tổng tổ hợp (cho x = 1, x = −1); số các tập con của tập hợp có n phần tử.',
    'Grade 10 Mathematics – Study Topics – Knowledge Connects with Life – Topic 2, Lesson 4 Newton’s Binomial Theorem (pp.32–37): Pascal’s triangle; combination numbers C_n^k and their two properties (symmetry, Pascal’s identity); Newton’s binomial formula and its proof by induction; the general term T_{k+1}; the coefficient of x^k in (ax + b)^n; sums of combinations (setting x = 1, x = −1); the number of subsets of an n-element set.'
  ),
  outOfScopeNote: T(
    'Nếu câu hỏi cần nhị thức Newton với số mũ không nguyên (số thực), định lí đa thức (multinomial) hoặc xác suất nâng cao, hãy nói rõ đó là kiến thức mở rộng rồi quay lại nhị thức Newton với số mũ nguyên dương.',
    'If a question needs the binomial series with non-integer (real) exponents, the multinomial theorem or advanced probability, say clearly that it is extension knowledge and return to the binomial theorem with positive integer exponents.'
  ),
};
