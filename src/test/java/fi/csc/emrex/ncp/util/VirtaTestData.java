package fi.csc.emrex.ncp.util;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import fi.csc.emrex.ncp.virta.VirtaClient;
import fi.csc.tietovaranto.luku.OpiskelijanKaikkiTiedotResponse;
import fi.csc.tietovaranto.luku.OpiskelijanTiedotResponse;
import jakarta.xml.bind.JAXBContext;
import jakarta.xml.bind.JAXBException;
import java.nio.file.Path;
import mace.funet_fi.virta._2015._09._01.OpiskelijaTyyppi;
import mace.funet_fi.virta._2015._09._01.OpiskelijatTyyppi;

/**
 * Stored VIRTA responses, so that tests do not depend on the VIRTA test service,
 * which is not reachable from GitHub Actions.
 */
public class VirtaTestData {

  private static final Path STUDIES = Path.of("src/test/resources/virta_xml/OpiskelijanKaikkiTiedotResponse.xml");

  private VirtaTestData() {
  }

  /** Makes a mocked VirtaClient answer every request with the stored test person. */
  public static void stub(VirtaClient virtaClient) throws Exception {
    // Read again for each call, as a real response would never be shared between requests.
    when(virtaClient.fetchStudiesAndLearnerDetails(any())).thenAnswer(call -> studies());
    when(virtaClient.fetchLearnerDetails(any())).thenAnswer(call -> learnerDetails());
  }

  private static OpiskelijanKaikkiTiedotResponse studies() throws JAXBException {
    return (OpiskelijanKaikkiTiedotResponse) JAXBContext.newInstance(OpiskelijanKaikkiTiedotResponse.class)
        .createUnmarshaller().unmarshal(STUDIES.toFile());
  }

  private static OpiskelijanTiedotResponse learnerDetails() {
    OpiskelijaTyyppi student = new OpiskelijaTyyppi();
    student.setAvain("EMX888");
    student.setHenkilotunnus("180766-2213");
    student.setEtunimet("Teppo");
    student.setSukunimi("Testaaja");
    student.setSukupuoli("1");

    OpiskelijatTyyppi students = new OpiskelijatTyyppi();
    students.getOpiskelija().add(student);

    OpiskelijanTiedotResponse response = new OpiskelijanTiedotResponse();
    response.setOpiskelijat(students);
    return response;
  }
}
