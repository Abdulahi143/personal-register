using PersonalRegister.Domain;
using PersonalRegister.Persistence;

namespace PersonalRegister.Services;

// OBS! Konstruktorn har ändrats för att ta emot SimulationSettings
public sealed class ReaperService(
    IWorkerRepository repo, 
    ILogger<ReaperService> log,
    SimulationSettings settings) : BackgroundService 
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            try
            {
                var now = DateTimeOffset.UtcNow;
                var changed = 0;
                
                // --- Logiken för att markera DECEASED är oförändrad ---
                foreach (var w in repo.All())
                {
                    if (w.Status == WorkerStatus.ACTIVE &&
                        w.ExpectedDeathAt != default &&
                        w.ExpectedDeathAt <= now)
                    {
                        // Ställer in den sista klockslaget vid modifiering
                        repo.Upsert(w with { Status = WorkerStatus.DECEASED }, now); 
                        changed++;
                    }
                }
                
                if (changed > 0)
                    log.LogInformation("Reaper marked {Count} workers as DECEASED", changed);
            }
            catch (Exception ex)
            {
                log.LogError(ex, "Reaper tick failed");
            }

            // --- ANVÄNDER SimulationSettings för intervallet ---
            // Detta gör att ni kan justera hastigheten via AdminController
            await Task.Delay(settings.ReaperInterval, ct);
        }
    }
}