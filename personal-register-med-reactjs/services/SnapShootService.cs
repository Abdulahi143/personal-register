using PersonalRegister.Domain;
using PersonalRegister.Persistence;

namespace PersonalRegister.Services
{
    public sealed class SnapshotService : BackgroundService
    {
        private readonly IWorkerRepository _repo;
        private readonly ISnapshotStore<Worker> _snapshot;
        private readonly ILogger<SnapshotService> _log;

        public SnapshotService(IWorkerRepository repo, ISnapshotStore<Worker> snapshot, ILogger<SnapshotService> log)
        {
            _repo = repo;
            _snapshot = snapshot;
            _log = log;
        }

        protected override async Task ExecuteAsync(CancellationToken ct)
        {
            var timer = new PeriodicTimer(TimeSpan.FromMinutes(5));
            try
            {
                while (await timer.WaitForNextTickAsync(ct))
                {
                    try
                    {
                        var all = _repo.All().ToArray();
                        await _snapshot.WriteAsync(all, ct);
                        _log.LogInformation("Snapshot written with {Count} workers", all.Length);
                    }
                    catch (OperationCanceledException) { }
                    catch (Exception ex)
                    {
                        _log.LogError(ex, "Snapshot write failed");
                    }
                }
            }
            finally
            {
                timer.Dispose();
            }
        }
    }
}