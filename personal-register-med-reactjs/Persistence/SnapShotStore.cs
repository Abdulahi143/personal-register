using System.Text.Json;

namespace PersonalRegister.Persistence;

public sealed class SnapshotStore<T> : ISnapshotStore<T>
{
    private readonly string _path;

    public SnapshotStore(string path)
    {
        _path = path;
    }

    public void Write(IEnumerable<T> items)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(_path)!);
        var tmp = _path + ".tmp";
        using var sw = new StreamWriter(tmp);
        foreach (var item in items)
        {
            sw.WriteLine(JsonSerializer.Serialize(item));
        }
        sw.Flush();
        File.Move(tmp, _path, overwrite: true);
    }

    public IEnumerable<T> Read()
    {
        if (!File.Exists(_path)) yield break;
        foreach (var line in File.ReadLines(_path))
        {
            if (!string.IsNullOrWhiteSpace(line))
                yield return System.Text.Json.JsonSerializer.Deserialize<T>(line)!;
        }
    }
}