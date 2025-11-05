using System.Text.Json.Serialization;
using PersonalRegister.Domain;
using PersonalRegister.Persistence;
using PersonalRegister.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

var dataDir = Path.Combine(builder.Environment.ContentRootPath, "data");
Directory.CreateDirectory(dataDir);

// Simulation settings
var settings = new SimulationSettings(
    
    /*Abdulahi: För redovisning kan vi förkorta ner tiden till 1 min*/
    /*reaperInterval: TimeSpan.FromMinutes(1),
    birthInterval: TimeSpan.FromMinutes(1),
    workerLifespanDays: 1.0 / 1440.0*/
    
reaperInterval: TimeSpan.FromDays(14), 
birthInterval: TimeSpan.FromDays(7), 
workerLifespanDays: 14.0 
    
    );

builder.Services.AddSingleton(settings);

// IMPORTANT: register snapshot store BEFORE repository
builder.Services.AddSingleton<ISnapshotStore<Worker>>(_ => new SnapshotStore<Worker>(Path.Combine(dataDir, "snapshot.ndjson")));

// Now repository (depends on SnapshotStore)
builder.Services.AddSingleton<IWorkerRepository>(sp =>
{
    var s = sp.GetRequiredService<SimulationSettings>();
    var snap = sp.GetRequiredService<ISnapshotStore<Worker>>();
    return new InMemoryWorkerRepository(s, snap);
});

// Hosted services
builder.Services.AddHostedService<ReaperService>();
builder.Services.AddHostedService<BirthService>();
builder.Services.AddHostedService<SnapshotService>();

builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

// Read snapshot at startup
{
    var repo = app.Services.GetRequiredService<IWorkerRepository>();
    var snap = app.Services.GetRequiredService<ISnapshotStore<Worker>>();
    var now = DateTimeOffset.UtcNow;

    foreach (var w in snap.Read())
        repo.Upsert(w with { LastLoadedAt = now }, now);
}

app.UseCors();
app.UseHttpsRedirection();
app.MapControllers();
app.Run();