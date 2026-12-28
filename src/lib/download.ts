interface ClaudeHost {
  use(name: 'downloads'): Promise<{
    save(file: { filename: string; data: Blob }): Promise<unknown>;
  } | null>;
}

/** 下载原文件。普通浏览器里直接保存；在 claude.ai 预览页里走它提供的下载接口 */
export async function downloadFile(src: string, filename: string): Promise<void> {
  const response = await fetch(src);
  if (!response.ok) throw new Error('文件读取失败');
  const blob = await response.blob();

  const host = (window as unknown as { claude?: ClaudeHost }).claude;
  if (host) {
    const downloads = await host.use('downloads');
    if (!downloads) throw new Error('下载不可用');
    await downloads.save({ filename, data: blob });
    return;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
