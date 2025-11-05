using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;

namespace PersonalRegister.Persistence
{
    public sealed class SnapshotStore<T> : ISnapshotStore<T>
    {
        private readonly string _path;

        public SnapshotStore(string path) => _path = path;

        public async Task WriteAsync(IEnumerable<T> items, CancellationToken ct = default)
        {
            var dir = Path.GetDirectoryName(_path);
            if (!string.IsNullOrEmpty(dir))
                Directory.CreateDirectory(dir);

            var tmp = _path + ".tmp";

            await using (var fs = new FileStream(tmp, FileMode.Create, FileAccess.Write, FileShare.None, 4096, useAsync: true))
            await using (var sw = new StreamWriter(fs))
            {
                foreach (var item in items)
                {
                    ct.ThrowIfCancellationRequested();
                    await sw.WriteLineAsync(JsonSerializer.Serialize(item)).ConfigureAwait(false);
                }
                await sw.FlushAsync().ConfigureAwait(false);
            }

            // Atomisk ersättning (overwrite)
            File.Move(tmp, _path, overwrite: true);
        }

        public IEnumerable<T> Read()
        {
            if (!File.Exists(_path)) yield break;
            foreach (var line in File.ReadLines(_path))
            {
                if (string.IsNullOrWhiteSpace(line)) continue;
                yield return JsonSerializer.Deserialize<T>(line)!;
            }
        }
    }
}