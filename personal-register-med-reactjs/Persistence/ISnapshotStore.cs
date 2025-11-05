using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace PersonalRegister.Persistence
{
    public interface ISnapshotStore<T>
    {
        Task WriteAsync(IEnumerable<T> items, CancellationToken ct = default);
        IEnumerable<T> Read();
    }
}