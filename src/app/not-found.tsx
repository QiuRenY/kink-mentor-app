export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f7f8fa] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-300 mb-2">404</h1>
        <p className="text-gray-400 mb-4">页面不存在</p>
        <a href="/" className="text-blue-500 hover:text-blue-600 text-sm">返回首页</a>
      </div>
    </div>
  );
}
