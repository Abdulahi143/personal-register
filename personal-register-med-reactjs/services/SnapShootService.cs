using PersonalRegister.Domain;
using PersonalRegister.Persistence;

namespace PersonalRegister.Services;

public sealed class SnapshotService(
    IWorkerRepository repo,
    ISnapshotStore<Worker> snapshot,
    ILogger<SnapshotService> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            try
            {
                var all = repo.All().ToArray();
                snapshot.Write(all);
                log.LogInformation("Snapshot written with {Count} workers", all.Length);
            }
            catch (Exception ex)
            {
                log.LogError(ex, "Snapshot write failed");
            }
            await Task.Delay(TimeSpan.FromMinutes(5), ct);
        }
    }
}