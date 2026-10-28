import { useState } from 'react';
import { api } from '../../../lib/axios';

type ExcelExportButtonProps = {
  month: string;
};

export default function ExcelExportButton({
  month,
}: ExcelExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);

    try {
      const response = await api.get('/api/receipts/export/excel', {
        params: { month },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');

      link.href = url;
      link.download = `家計簿支出明細_${month}.xlsx`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Excel出力に失敗しました', error);
      window.alert('Excel出力に失敗しました。ログイン状態や通信を確認してください。');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      className="excel-export-button"
    >
      {isExporting ? '出力中...' : 'Excel出力'}
    </button>
  );
}